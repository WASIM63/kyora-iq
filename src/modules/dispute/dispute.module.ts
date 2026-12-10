import { forwardRef, Module } from '@nestjs/common';
import { DisputeService } from './dispute.service';
import { ApiDisputeController } from './controllers/api/api-dispute.controller';
import { Dispute } from './entities/dispute.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingModule } from '../booking/booking.module';
import { PlatformConfigModule } from '../platform-config/platform-config.module';
import { AdminDisputeController } from './controllers/web/admin-dispute.controller';
import { UserModule } from '../user/user.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Dispute]),
    BookingModule,
    PlatformConfigModule,
    forwardRef(() => UserModule),
    forwardRef(() => NotificationModule),
  ],
  controllers: [ApiDisputeController, AdminDisputeController],
  providers: [DisputeService],
})
export class DisputeModule {}
