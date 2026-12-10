import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { AdminUserController } from './controllers/Web/admin-user.controller';
import { User } from './entities/user.entity';
import { Consultant } from './entities/consultant.entity';
import { ApiUserController } from './controllers/Api/api-user.controller';
import { Category } from '../category/entities/category.entity';
import { BookingModule } from '../booking/booking.module';
import { ReviewModule } from '../review/review.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Category, Consultant]),
    forwardRef(() => BookingModule),
    forwardRef(() => ReviewModule),
  ],
  providers: [UserService],
  controllers: [ApiUserController, AdminUserController],
  exports: [UserService],
})
export class UserModule {}
