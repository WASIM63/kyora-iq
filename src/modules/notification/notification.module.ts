import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { ApiNotificationController } from './controllers/api/api-notification.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Notification])],
  controllers: [ApiNotificationController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
