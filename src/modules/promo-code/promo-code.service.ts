import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePromoCodeDto } from './dto/req/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/req/update-promo-code.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PromoCode } from './entities/promo-code.entity';
import { MoreThan, Repository } from 'typeorm';
import { paginate, PaginateQuery } from 'nestjs-paginate';
import { Booking } from '../booking/entities/booking.entity';
import { BookingStatus, PromoCodeType } from '../../common/enums';

@Injectable()
export class PromoCodeService {
  constructor(
    @InjectRepository(PromoCode) private promoCodeRepo: Repository<PromoCode>,
  ) {}

  findOne(code: string) {
    return this.promoCodeRepo.findOne({
      where: {
        code: code,
        isActive: true,
        expiresAt: MoreThan(new Date()) || null,
      },
    });
  }

  async create(
    createPromoCodeDto: CreatePromoCodeDto & {
      type?: PromoCodeType;
      userId?: string | null;
    },
  ) {
    createPromoCodeDto.code = createPromoCodeDto.code.trim().toUpperCase();
    const existingConfig = await this.promoCodeRepo.findOne({
      where: { code: createPromoCodeDto.code },
    });
    if (existingConfig) {
      throw new Error(
        `Promo code with code "${createPromoCodeDto.code}" already exists`,
      );
    }
    const config = this.promoCodeRepo.create(createPromoCodeDto);
    return this.promoCodeRepo.save(config);
  }

  async validatePromoCode(code: string, userId: string) {
    const promoCode = await this.promoCodeRepo
      .createQueryBuilder('promo')
      .leftJoin(
        Booking,
        'booking',
        'booking.promoCodeId = promo.id AND booking.userId = :userId AND booking.status IN (:...status)',
        { userId, status: [BookingStatus.COMPLETED, BookingStatus.CANCELLED] },
      )
      .where('promo.code = :code', { code })
      .andWhere('promo.isActive = :isActive', { isActive: true })
      .andWhere('(promo.expiresAt IS NULL OR promo.expiresAt > :now)', {
        now: new Date(),
      })
      .groupBy('promo.id')
      .having('COUNT(booking.id) < promo.maxUse')
      .getOne();

    if (!promoCode) {
      throw new NotFoundException('Promo code is invalid or expired');
    }

    if (
      promoCode.type === PromoCodeType.USER_SPECIFIC &&
      promoCode.userId !== userId
    ) {
      throw new NotFoundException('Promo code is not valid for this user');
    }

    return promoCode;
  }

  async fetchPromoCodeForUsers(userId: string) {
    const promoCodes = await this.promoCodeRepo
      .createQueryBuilder('promo')
      .leftJoin(
        Booking,
        'booking',
        'booking.promoCodeId = promo.id AND booking.userId = :userId',
        { userId },
      )
      .where('promo.isActive = :isActive', { isActive: true })
      .andWhere('(promo.expiresAt IS NULL OR promo.expiresAt > :now)', {
        now: new Date(),
      })
      .andWhere('promo.type = :type', { type: PromoCodeType.GENERAL })
      .groupBy('promo.id')
      .having('COUNT(booking.id) < promo.maxUse')
      .getMany();

    return promoCodes;
  }

  async findAll(query: PaginateQuery, where?: any) {
    const result = await paginate(query, this.promoCodeRepo, {
      sortableColumns: [
        'createdAt',
        'code',
        'discountPercentage',
        'expiresAt',
        'isActive',
        'maxUse',
        'type',
      ],
      searchableColumns: [
        'code',
        'discountPercentage',
        'expiresAt',
        'isActive',
        'maxUse',
        'type',
        'user.name',
      ],
      relations: ['user'],
      filterableColumns: {
        maxUse: true,
        expiresAt: true,
        isActive: true,
      },
      defaultSortBy: [
        ['isActive', 'DESC'],
        ['code', 'ASC'],
      ],
      defaultLimit: 50,
      maxLimit: 100,
      where,
    });
    return result;
  }

  async toggleActiveStatus(id: string) {
    const promoCode = await this.promoCodeRepo.findOne({ where: { id } });
    if (!promoCode) {
      throw new NotFoundException(`Promo code with id "${id}" not found`);
    }
    if (promoCode.type === PromoCodeType.USER_SPECIFIC) {
      throw new BadRequestException(
        'Cannot toggle active status for user specific promo codes',
      );
    }
    return this.promoCodeRepo.update(id, { isActive: !promoCode.isActive });
  }

  async update(id: string, updatePromoCodeDto: UpdatePromoCodeDto) {
    const config = await this.promoCodeRepo.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`Promo code with id "${id}" not found`);
    }
    return this.promoCodeRepo.update(id, updatePromoCodeDto);
  }
}
