import { forwardRef, Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { Review } from './entities/review.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiReviewController } from './controllers/api/api-review.controller';
import { BookingModule } from '../booking/booking.module';
import { NotificationModule } from '../notification/notification.module';
import { AdminReviewController } from './controllers/web/admin-review.controller';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Review]),
    forwardRef(() => BookingModule),
    NotificationModule,
    forwardRef(() => UserModule),
  ],
  controllers: [ApiReviewController, AdminReviewController],
  providers: [ReviewService],
  exports: [ReviewService],
})
export class ReviewModule {}
