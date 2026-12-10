import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Stripe from 'stripe';
import { Booking } from '../booking/entities/booking.entity';
import { PaymentService } from '../payment/payment.service';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
  ) {
    this.stripe = new Stripe(
      this.configService.get('STRIPE_SECRET_KEY') as string,
      {
        apiVersion: '2026-06-24.dahlia',
      },
    );
  }

  async createCheckoutSession(bookingDetails: Booking) {
    const session = await this.stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: Math.round(bookingDetails.finalAmount),
            product_data: {
              name: bookingDetails.category?.name,
              description: `Booking with ${bookingDetails.consultant?.user?.name} for ${bookingDetails.hoursBooked} hours`,
              images: [
                'https://www.kyoraiq.com/cdn/shop/files/Logo.png?v=1760015448&width=200',
              ],
            },
          },
          quantity: 1,
          adjustable_quantity: {
            enabled: false,
          },
        },

        // Example: service fee
        ...(bookingDetails.clientPlatformFeePercentage > 0
          ? [
              {
                price_data: {
                  currency: 'usd',
                  unit_amount: Math.round(
                    bookingDetails.totalAmount *
                      (bookingDetails.clientPlatformFeePercentage / 100),
                  ),
                  product_data: {
                    name: 'Platform Fee',
                  },
                },
                quantity: 1,
                adjustable_quantity: {
                  enabled: false,
                },
              },
              {
                price_data: {
                  currency: 'usd',
                  unit_amount: Math.round(
                    bookingDetails.totalAmount *
                      (bookingDetails.taxPercentage / 100),
                  ),
                  product_data: {
                    name: 'Sales Tax',
                  },
                },
                quantity: 1,
                adjustable_quantity: {
                  enabled: false,
                },
              },
            ]
          : []),
      ],
      branding_settings: {
        background_color: '#ffffff',
        button_color: '#405189',
        display_name: 'Kyora IQ',
        logo: {
          type: 'url',
          url: 'https://www.kyoraiq.com/cdn/shop/files/Logo.png?v=1760015448&width=200',
        },
      },
      metadata: {
        bookingId: bookingDetails.bookingId,
        id: bookingDetails.id,
      },
      allow_promotion_codes: true,
      mode: 'payment',
      payment_method_types: ['card', 'upi'],
      submit_type: 'book',
      success_url:
        'http://localhost:3000/web/stripe/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url:
        'http://localhost:3000/web/stripe/cancel?session_id={CHECKOUT_SESSION_ID}',
    });
    console.log(JSON.stringify(session, null, 2));
    return session;
  }

  async retrieveCheckoutSession(sessionId: string) {
    const session = await this.stripe.checkout.sessions.retrieve(sessionId);
    return session;
  }

  async createCoupon(
    name: string,
    percentOff: number,
    duration: 'once' | 'repeating' | 'forever',
  ) {
    const coupon = await this.stripe.coupons.create({
      name,
      percent_off: percentOff,
      duration,
    });
    return coupon;
  }

  async handleWebhookEvent(rawBody: string | Uint8Array, signature: string) {
    console.log('📶Received Stripe webhook event with signature:', signature);
    const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (error) {
      throw new BadRequestException(`Webhook Error: ${error.message}`);
    }

    console.log(`Webhook received: ${JSON.stringify(event, null, 2)}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await this.paymentService.handleCheckoutSessionCompleted(session);
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        await this.paymentService.getPaymentLink(
          session.metadata?.id as string,
        );
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return { received: true };
  }
}
