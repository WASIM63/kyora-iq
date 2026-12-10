import { Processor, WorkerHost } from '@nestjs/bullmq';
import { NotificationService } from '../notification/notification.service';
import { BookingService } from './booking.service';
import {
  BookingStatus,
  NotificationType,
  PromoCodeType,
} from '../../common/enums';
import { generatePromoCode } from '../../utils/generate-promo-code';
import * as ejs from 'ejs';
import { PromoCodeService } from '../promo-code/promo-code.service';
import { sendMail } from '../../utils/sendMail';

@Processor('booking-cart')
export class BookingProcessor extends WorkerHost {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly bookingService: BookingService,
    private readonly promoCodeService: PromoCodeService,
  ) {
    super();
  }
  async process(job: any) {
    console.log('Processing job:', job.id, 'with data:', job.data);
    const data = job.data;
    const booking = await this.bookingService.findOne(data.bookingUId);
    if (!booking || booking.status !== BookingStatus.PENDING) return;
    if (data && data.time === '30-minutes') {
      await this.notificationService.create(
        {
          message: `Your ${booking.category.name} is waiting! Complete booking.`,
          type: NotificationType.BOOKING_REMINDER,
          metadata: {
            bookingId: booking.id,
          },
        },
        booking.user.id,
      );
    } else if (data && data.time === '6-hours') {
      await this.notificationService.create(
        {
          message: `Still need that ${booking.category.name} audit? Complete your booking now.`,
          type: NotificationType.BOOKING_REMINDER,
          metadata: {
            bookingId: booking.id,
          },
        },
        booking.user.id,
      );
    } else if (data && data.time === '24-hours') {
      const generateCode = generatePromoCode();
      const promoCode = await this.promoCodeService.create({
        code: generateCode,
        discountPercentage: 10,
        expiresAt: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000),
        type: PromoCodeType.USER_SPECIFIC,
        userId: booking.user.id,
      }); // Expires in 7 days

      const htmlBody = await new Promise<string>((resolve, reject) => {
        ejs.renderFile(
          'src\\assets\\templates\\booking-discount-mail.ejs',
          {
            promoCode: promoCode.code,
            discountPercentage: promoCode.discountPercentage,
            consultantName: booking.consultant.user.name,
            category: booking.category.name,
            bookedHours: booking.hoursBooked,
            basePrice: booking.totalAmount,
            basePriceAfterDiscount:
              booking.totalAmount * (1 - promoCode.discountPercentage / 100),
            link: `${process.env.APP_URL}:${process.env.PORT}/api/bookings/${booking.id}`,
            expiresAt: '7 days', // You can format this as needed
          },
          (err, html) => {
            if (err) {
              console.error('Error rendering email template:', err);
              reject(err);
            } else {
              resolve(html);
            }
          },
        );
      });

      await sendMail(
        booking.user.email,
        `Don't Miss Out – Complete Your Booking & Save ${promoCode.discountPercentage}%!`,
        htmlBody,
      );
    }
  }
}
