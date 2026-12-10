import { forwardRef, Module } from '@nestjs/common';
import { PromoCodeService } from './promo-code.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromoCode } from './entities/promo-code.entity';
import { UserModule } from '../user/user.module';
import { PromoCodeController } from './controllers/api/api-promo-code.controller';
import { AdminPromoCodeController } from './controllers/web/admin-promo-code.controller';
import { BookingModule } from '../booking/booking.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PromoCode]),
    forwardRef(() => UserModule),
    forwardRef(() => BookingModule),
  ],
  controllers: [PromoCodeController, AdminPromoCodeController],
  providers: [PromoCodeService],
  exports: [PromoCodeService],
})
export class PromoCodeModule {}
