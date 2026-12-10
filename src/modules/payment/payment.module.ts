import { forwardRef, Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Payment } from './entities/payment.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiPaymentController } from './controllers/api/api-payment.controller';
import { NotificationModule } from '../notification/notification.module';
import { BookingModule } from '../booking/booking.module';
import { StripeModule } from '../stripe/stripe.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment]),
    NotificationModule,
    forwardRef(() => BookingModule),
    forwardRef(() => StripeModule),
  ],
  controllers: [ApiPaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}
