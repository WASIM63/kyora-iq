import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  UseGuards,
  NotFoundException,
  Req,
  Res,
} from '@nestjs/common';
import { BookingService } from '../../booking.service';
import { UpdateBookingDto } from '../../dto/req/update-booking.dto';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { plainToInstance } from 'class-transformer';
import { BookingHistoryDto } from '../../dto/res/booking-history.dto';
import { ReviewService } from '../../../review/review.service';
import { NotificationType, UserRole } from '../../../../common/enums';
import { NotificationService } from '../../../notification/notification.service';
import { AuthGuard } from '../../../../common/guards/auth.guard';
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { Request, Response } from 'express';
import { BookingInvoiceDto } from '../../dto/res/booking-invoice.dto';

@Controller('admin/bookings')
@UseGuards(AuthGuard, AdminGuard)
export class AdminBookingController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly reviewService: ReviewService,
    private readonly notificationService: NotificationService,
  ) {}

  @Get()
  async findAllBookings(
    @Paginate() query: PaginateQuery,
    @Req() request: Request,
    @Res() res: Response,
  ) {
    const isAjax =
      request.xhr ||
      request.headers['accept']?.includes('application/json') ||
      request.headers['x-requested-with'] === 'XMLHttpRequest';

    if (isAjax) {
      const bookings = await this.bookingService.findAll(query);
      const data = bookings.data.map((booking) => ({
        bookingUId: booking.id,
        bookingId: booking.bookingId,
        user: {
          id: booking.user.id,
          name: booking.user.name,
        },
        consultant: {
          id: booking.consultant.id,
          user: {
            name: booking.consultant.user.name,
          },
        },
        status: booking.status,
        category: {
          id: booking.category.id,
          name: booking.category.name,
        },
        payment: {
          createdAt: booking.payment?.createdAt,
          amount: booking.payment?.amount,
        },
        createdAt: booking.createdAt,
      }));
      return res.json({
        data,
        draw: Number(request.query.draw) || 1,
        recordsTotal: bookings.meta.totalItems,
        recordsFiltered: bookings.meta.totalItems,
      });
    }

    return res.render('pages/booking/index.ejs', {
      title: 'Bookings',
      page_title: 'Booking DataTable',
      folder: 'Booking',
      path: 'admin/bookings',
      data: [],
    });
  }

  @Get('history')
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
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const booking = await this.bookingService.findOne(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return res.render('pages/booking/invoice.ejs', {
      title: 'Booking Details',
      page_title: 'Booking Details',
      folder: 'Booking',
      booking: plainToInstance(BookingInvoiceDto, booking, {
        excludeExtraneousValues: true,
      }),
      path: 'admin/bookings',
    });
  }

  @Patch(':id')
  @UseGuards(ClientGuard)
  async update(
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
  ) {
    return await this.bookingService.update(id, updateBookingDto);
  }

  @Patch(':id/mark-as-completed')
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
