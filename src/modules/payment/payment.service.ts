import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity';
import { Repository } from 'typeorm';
import { Booking } from '../booking/entities/booking.entity';
import { BookingQueue } from '../booking/booking.queue';
import { StripeService } from '../stripe/stripe.service';
import {
  BookingStatus,
  PaymentFor,
  PaymentStatus,
  PromoCodeType,
} from '../../common/enums';
import * as Stripe from 'stripe';
import { PromoCode } from '../promo-code/entities/promo-code.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    private readonly bookingQueue: BookingQueue,
    private readonly stripeServce: StripeService,
  ) {}

  async getPaymentLink(bookingUid: string) {
    const booking = await this.paymentRepo.manager.findOne(Booking, {
      where: { id: bookingUid },
      relations: [
        'payment',
        'consultant',
        'consultant.user',
        'category',
        'user',
        'promoCode',
      ],
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.payment) {
      console.log(
        'Existing Payment:',
        JSON.stringify(booking.payment, null, 2),
      );
      const stripeSession = await this.stripeServce.retrieveCheckoutSession(
        booking.payment.stripeSessionId,
      );
      console.log('Stripe Session:', JSON.stringify(stripeSession, null, 2));
      if (
        stripeSession.payment_status === 'paid' &&
        booking.payment.status === PaymentStatus.COMPLETED &&
        booking.payment.stripePaymentIntentId
      ) {
        throw new BadRequestException(
          'Payment already completed for this booking, check the payment status for more details',
        );
      } else if (
        stripeSession.status === 'open' &&
        stripeSession.payment_status === 'unpaid'
      ) {
        return {
          ...booking.payment,
          message: 'Payment is pending',
          paymentUrl: stripeSession.url,
        };
      } else if (
        stripeSession.status === 'expired' &&
        stripeSession.payment_status === 'unpaid'
      ) {
        const newStripeSession =
          await this.stripeServce.createCheckoutSession(booking);
        this.paymentRepo.manager.update(
          Payment,
          { id: booking.payment.id },
          {
            stripeSessionId: newStripeSession.id,
          },
        );
        const updatedPayment = await this.paymentRepo.manager.findOne(Payment, {
          where: { id: booking.payment.id },
          relations: [
            'booking',
            'booking.consultant',
            'booking.category',
            'booking.user',
          ],
        });
        return {
          ...updatedPayment,
          message:
            'Payment link has expired, please generate a new payment link',
          paymentUrl: newStripeSession.url,
        };
      }
    }

    const newStripeSession =
      await this.stripeServce.createCheckoutSession(booking);

    const newPayment = this.paymentRepo.manager.create(Payment, {
      stripeSessionId: newStripeSession.id,
      booking: booking,
      amount: booking.finalAmount,
      status: PaymentStatus.PENDING,
      paymentFor: PaymentFor.BOOKING,
    });

    const savedPayment = await this.paymentRepo.manager.save(newPayment);
    booking.payment = savedPayment;
    await this.paymentRepo.manager.save(booking);

    const updatedBooking = await this.paymentRepo.manager.findOne(Booking, {
      where: { id: booking.id },
      relations: ['payment', 'consultant', 'category', 'user'],
    });

    return {
      ...updatedBooking?.payment,
      message: 'Payment link generated',
      paymentUrl: newStripeSession.url,
    };
  }

  async handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
    if (session.payment_status !== 'paid') {
      return;
    }
    const bookingId = session.metadata?.id;
    if (!bookingId) {
      throw new BadRequestException(
        'Booking ID missing from Stripe session metadata',
      );
    }

    return this.paymentRepo.manager.transaction(async (manager) => {
      const booking = await manager.findOne(Booking, {
        where: { id: bookingId },
        relations: ['payment', 'consultant', 'consultant.user', 'promoCode'],
      });
      if (!booking) {
        throw new NotFoundException('Booking not found');
      }
      if (!booking.payment) {
        throw new NotFoundException('Payment not found for this booking');
      }

      booking.payment.status = PaymentStatus.COMPLETED;
      booking.payment.stripePaymentIntentId = session.payment_intent as string;
      booking.status = BookingStatus.CONFIRMED;
      booking.consultant.walletAmount +=
        booking.totalAmount - booking.clientPlatformFeePercentage;

      // deactivate the promo code after use
      if (
        booking.promoCode &&
        booking.promoCode.type === PromoCodeType.USER_SPECIFIC
      ) {
        await manager.update(
          PromoCode,
          { id: booking.promoCode.id },
          { isActive: false },
        );
      }

      await manager.save(booking.payment);
      await manager.save(booking.consultant);
      const savedBooking = await manager.save(booking);

      // remove all reminders for this booking from the queue
      await this.bookingQueue.removeReminder(savedBooking.id);

      return savedBooking;
    });
  }
}
