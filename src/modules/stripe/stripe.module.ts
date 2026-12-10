import { forwardRef, Module } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { ApiStripeController } from './controllers/api/api-stripe.controller';
import { ConfigModule } from '@nestjs/config';
import { PaymentModule } from '../payment/payment.module';
import { StripeCallbackController } from './controllers/web/stripe-callback.controller';

@Module({
  imports: [ConfigModule, forwardRef(() => PaymentModule)],
  controllers: [ApiStripeController, StripeCallbackController],
  providers: [StripeService],
  exports: [StripeService],
})
export class StripeModule {}
