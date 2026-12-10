import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { BookingService } from '../../booking.service';
import { UpdateBookingDto } from '../../dto/req/update-booking.dto';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { CreateBookingDto } from '../../dto/req/create-booking.dto';
import { BookingDetailsDto } from '../../dto/res/booking-details.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { plainToInstance } from 'class-transformer';
import { BookingHistoryDto } from '../../dto/res/booking-history.dto';
import { BookingSummaryDto } from '../../dto/res/booking-summary.dto';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { ReviewService } from '../../../review/review.service';
import { NotificationType, UserRole } from '../../../../common/enums';
import { NotificationService } from '../../../notification/notification.service';
import { EmailVerifyGuard } from '../../../../common/guards/email-verify.guard';

@Controller('api/bookings')
@UseGuards(JwtAuthGuard, EmailVerifyGuard)
export class ApiBookingController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly reviewService: ReviewService,
    private readonly notificationService: NotificationService,
  ) {}

  @Post('create')
  @Serialize(BookingDetailsDto)
  @UseGuards(ClientGuard)
  async create(
    @Body() createBookingDto: CreateBookingDto,
    @CurrentUser() user: User,
  ) {
    const booking = await this.bookingService.create(createBookingDto, user);
    return {
      message: 'Booking created successfully',
      payload: booking,
    };
  }

  @Get('history')
  @Serialize()
  async bookingHistory(
    @Paginate() query: PaginateQuery,
    @CurrentUser() user: User,
  ) {
    const where =
      user.role === UserRole.CLIENT
        ? { user: { id: user.id } }
        : { consultant: { user: { id: user.id } } };

    const bookings = await this.bookingService.findAll(query, where);
    return {
      message: 'Booking history fetched successfully',
      payload: {
        ...bookings,
        data: bookings.data.map((booking) =>
          plainToInstance(BookingHistoryDto, booking, {
            excludeExtraneousValues: true,
            groups:
              user.role === UserRole.CLIENT
                ? [UserRole.CLIENT]
                : [UserRole.CONSULTANT],
          }),
        ),
      },
    };
  }

  // booking summary
  @Get(':id')
  @Serialize()
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const booking = await this.bookingService.findOne(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.user.id !== user.id && booking.consultant.user.id !== user.id) {
      throw new NotFoundException('Booking not found');
    }

    const userReview = await this.reviewService.findOne(booking.id, user.id);
    return {
      message: 'Booking details fetched successfully',
      payload: plainToInstance(
        BookingSummaryDto,
        { ...booking, ...userReview },
        {
          excludeExtraneousValues: true,
          groups: [
            user.role === UserRole.CLIENT
              ? UserRole.CLIENT
              : UserRole.CONSULTANT,
          ],
        },
      ),
    };
  }

  @Patch(':id')
  @Serialize(BookingDetailsDto)
  @UseGuards(ClientGuard)
  async update(
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
  ) {
    return await this.bookingService.update(id, updateBookingDto);
  }

  @Patch(':id/mark-as-completed')
  @Serialize(BookingDetailsDto)
  @UseGuards(ClientGuard)
  async markAsCompleted(@Param('id') id: string, @CurrentUser() user: User) {
    const booking = await this.bookingService.findOne(id);
    if (!booking || booking.user.id !== user.id) {
      throw new NotFoundException('Booking not found');
    }
    const result = await this.bookingService.markAsCompleted(id);

    await this.notificationService.create(
      {
        type: NotificationType.BOOKING,
        message: `Your booking with ${result?.user?.name} has been completed.`,
        image_url: result?.user?.profilePicture,
        metadata: {
          bookingUId: result?.id,
          bookingId: result?.bookingId,
        },
      },
      result?.consultant?.user?.id as string,
    );

    return {
      message: 'Booking marked as completed',
      payload: result,
    };
  }
}
