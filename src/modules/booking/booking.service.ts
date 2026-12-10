import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateBookingDto } from './dto/req/update-booking.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity';
import { In, Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Consultant } from '../user/entities/consultant.entity';
import { CreateBookingDto } from './dto/req/create-booking.dto';
import { generateBookingId } from '../../utils/bookingId-generator';
import { PromoCodeService } from '../promo-code/promo-code.service';
import { PlatformConfigService } from '../platform-config/platform-config.service';
import {
  BookingStatus,
  ConsultantVerificationStatus,
} from '../../common/enums';
import { FilterOperator, paginate, PaginateQuery } from 'nestjs-paginate';
import { BookingQueue } from './booking.queue';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepo: Repository<Booking>,
    private readonly platformConfigService: PlatformConfigService,
    private readonly promoCodeService: PromoCodeService,
    private readonly bookingQueue: BookingQueue,
  ) {}

  async create(createBookingDto: CreateBookingDto, user: User) {
    // checking consulatant along with category
    const consultant = await this.bookingRepo.manager.findOne(Consultant, {
      where: {
        id: createBookingDto.consultantId,
        categories: { id: createBookingDto.categoryId },
        status: ConsultantVerificationStatus.APPROVED,
      },
      relations: ['categories', 'user'],
    });

    if (!consultant) {
      throw new NotFoundException('Consultant or category not found!');
    }

    const existingBooking = await this.bookingRepo.findOne({
      where: {
        user: { id: user.id },
        consultant: { id: createBookingDto.consultantId },
        category: { id: createBookingDto.categoryId },
        status: BookingStatus.PENDING,
      },
      relations: [
        'consultant',
        'consultant.user',
        'category',
        'user',
        'promoCode',
      ],
    });
    if (existingBooking) {
      return this.update(existingBooking.id, {
        hoursBooked: createBookingDto.hoursBooked,
      });
    }

    // promo code
    let promoCode;
    let promoDiscountPercentage = 0;
    if (createBookingDto.promoCode) {
      promoCode = await this.promoCodeService.validatePromoCode(
        createBookingDto.promoCode,
        user.id,
      );
      if (!promoCode) throw new BadRequestException('Invalid promo code!');
      promoDiscountPercentage = promoCode?.discountPercentage;
    }

    // platform fee
    const clientPlatformFeePercentage = await this.platformConfigService
      .getPlatformConfig('client_platform_fee_percentage')
      .then((f) => Number(f?.value));

    const consultantPlatformFeePercentage = await this.platformConfigService
      .getPlatformConfig('consultant_platform_fee_percentage')
      .then((f) => Number(f?.value));

    // tax fee
    const taxPercentage = await this.platformConfigService
      .getPlatformConfig('tax_percentage')
      .then((t) => Number(t?.value));

    // Generate unique bookingId
    let bookingId: string;
    do {
      bookingId = generateBookingId();
    } while (await this.bookingRepo.findOne({ where: { bookingId } }));

    // calculation
    const baseAmount = consultant.rate * createBookingDto.hoursBooked;
    const discountAmount = Math.floor(
      baseAmount * (promoDiscountPercentage * 0.01),
    );
    const calculatedPlatformFee = Math.floor(
      (baseAmount - discountAmount) * clientPlatformFeePercentage * 0.01,
    );

    const taxableAmount = baseAmount - discountAmount + calculatedPlatformFee;
    const finalAmount = Math.floor(
      taxableAmount + taxableAmount * taxPercentage * 0.01,
    );

    const booking = this.bookingRepo.create({
      ...createBookingDto,
      bookingId,
      user,
      consultant: consultant,
      category: consultant.categories.find(
        (category) => category.id === createBookingDto.categoryId,
      ),
      rateAtBooking: consultant.rate,
      hoursBooked: createBookingDto.hoursBooked,
      clientPlatformFeePercentage,
      consultantPlatformFeePercentage,
      taxPercentage,
      promoCode: promoCode != null ? promoCode : undefined,
      totalAmount: baseAmount,
      discountAmount,
      finalAmount,
    });

    const booked = await this.bookingRepo.save(booking);

    // Add the booking to the queue for 30 minutes, 6 hours, and 24 hours
    await this.bookingQueue.addReminder(booked.id);
    return booked;
  }

  async totalEarningsByConsultant(consultantId: string): Promise<number> {
    const result = await this.bookingRepo
      .createQueryBuilder('booking')
      .select(
        'SUM(booking.totalAmount - (booking.totalAmount * booking.consultantPlatformFeePercentage * 0.01))',
        'totalEarnings',
      )
      .where('booking.consultantId = :consultantId', { consultantId })
      .andWhere('booking.status = :status', { status: BookingStatus.COMPLETED })
      .getRawOne();
    return result.totalEarnings || 0;
  }

  async findAll(query: PaginateQuery, where?: any) {
    const bookings = await paginate(query, this.bookingRepo, {
      sortableColumns: [
        'createdAt',
        'finalAmount',
        'completedAt',
        'status',
        'category.name',
        'payment.amount',
        'payment.createdAt',
        'consultant.user.name',
        'user.name',
        'bookingId',
      ],
      searchableColumns: [],
      filterableColumns: {
        status: [FilterOperator.EQ, FilterOperator.IN],
        'category.name': [FilterOperator.EQ, FilterOperator.IN],
        promoCode: true,
      },
      relations: [
        'consultant',
        'consultant.user',
        'category',
        'user',
        'promoCode',
        'payment',
      ],
      defaultSortBy: [['createdAt', 'DESC']],
      defaultLimit: 10,
      maxLimit: 100,
      where,
    });
    return bookings;
  }

  //findone using booking UUID or booking id
  async findOne(id: string) {
    return this.bookingRepo.findOne({
      where: [{ id }, { bookingId: id }],
      relations: [
        'consultant',
        'consultant.user',
        'category',
        'user',
        'promoCode',
        'payment',
      ],
    });
  }

  async countBookingsByConsultant(consultantId: string): Promise<number> {
    return this.bookingRepo.count({
      where: {
        consultant: { id: consultantId },
        status: In([BookingStatus.COMPLETED]),
      },
    });
  }

  async markAsCompleted(id: string) {
    const booking = await this.bookingRepo.findOne({
      where: [{ id }, { bookingId: id }],
      relations: ['consultant', 'promoCode'],
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException('Booking is already marked as completed');
    }
    await this.bookingRepo.update(
      { id },
      {
        status: BookingStatus.COMPLETED,
        completedAt: new Date(),
      },
    );
    return this.bookingRepo.findOne({
      where: [{ id }, { bookingId: id }],
      relations: [
        'consultant',
        'promoCode',
        'user',
        'payment',
        'consultant.user',
      ],
    });
  }

  async update(id: string, updateBookingDto: UpdateBookingDto) {
    const booking = await this.bookingRepo.findOne({
      where: [{ id }, { bookingId: id }],
      relations: ['consultant', 'promoCode', 'user'],
    });
    if (!booking) throw new NotFoundException('Booking not found');

    // platform fee
    const clientPlatformFeePercentage = await this.platformConfigService
      .getPlatformConfig('client_platform_fee_percentage')
      .then((f) => Number(f?.value));

    const consultantPlatformFeePercentage = await this.platformConfigService
      .getPlatformConfig('consultant_platform_fee_percentage')
      .then((f) => Number(f?.value));

    // tax
    const taxPercentage = await this.platformConfigService
      .getPlatformConfig('tax_percentage')
      .then((t) => Number(t?.value));

    // promo code
    let promoCode;
    let promoDiscountPercentage = 0;
    if (updateBookingDto.promoCode) {
      promoCode = await this.promoCodeService.validatePromoCode(
        updateBookingDto.promoCode,
        booking.user.id,
      );
      if (!promoCode) throw new BadRequestException('Invalid promo code!');
      promoDiscountPercentage = promoCode?.discountPercentage;
    }

    // calculation
    const baseAmount =
      booking.consultant.rate *
      (updateBookingDto?.hoursBooked
        ? updateBookingDto.hoursBooked
        : booking.hoursBooked);

    const discountAmount = Math.floor(
      baseAmount * (promoDiscountPercentage * 0.01),
    );
    const calculatedPlatformFee = Math.floor(
      (baseAmount - discountAmount) * clientPlatformFeePercentage * 0.01,
    );

    const taxableAmount = baseAmount - discountAmount + calculatedPlatformFee;
    const finalAmount = Math.floor(
      taxableAmount + taxableAmount * taxPercentage * 0.01,
    );

    const updatedBooking = await this.bookingRepo.update(
      { id },
      {
        rateAtBooking: booking.consultant.rate,
        hoursBooked: updateBookingDto.hoursBooked,
        clientPlatformFeePercentage,
        consultantPlatformFeePercentage,
        taxPercentage,
        promoCode: promoCode != null ? promoCode : undefined,
        totalAmount: baseAmount,
        discountAmount,
        finalAmount,
      },
    );
    return this.bookingRepo.findOne({
      where: [{ id }, { bookingId: id }],
      relations: [
        'consultant',
        'consultant.user',
        'category',
        'user',
        'promoCode',
      ],
    });
  }
}
