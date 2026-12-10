import { forwardRef, Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { ApiBookingController } from './controllers/api/api-booking.controller';
import { Booking } from './entities/booking.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromoCodeModule } from '../promo-code/promo-code.module';
import { PlatformConfigModule } from '../platform-config/platform-config.module';
import { ReviewModule } from '../review/review.module';
import { NotificationModule } from '../notification/notification.module';
import { AdminBookingController } from './controllers/web/admin-booking.controller';
import { UserModule } from '../user/user.module';
import { BookingProcessor } from './booking.processor';
import { BullModule } from '@nestjs/bullmq';
import { BookingQueue } from './booking.queue';

@Module({
  imports: [
    TypeOrmModule.forFeature([Booking]),
    PromoCodeModule,
    PlatformConfigModule,
    ReviewModule,
    NotificationModule,
    forwardRef(() => UserModule),
    BullModule.registerQueue({
      name: 'booking-cart',
    }),
  ],
  controllers: [ApiBookingController, AdminBookingController],
  providers: [BookingService, BookingProcessor, BookingQueue],
  exports: [BookingService, BookingQueue],
})
export class BookingModule {}
