import { forwardRef, Module } from '@nestjs/common';
import { WorkshopService } from './workshop.service';
import { Workshop } from './entities/workshop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiWorkshopController } from './controllers/api/api-workshop.controller';
import { SubscriptionModule } from '../subscription/subscription.module';
import { AdminWorkshopController } from './controllers/web/admin-workshop.controller';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Workshop]),
    SubscriptionModule,
    forwardRef(() => UserModule),
  ],
  controllers: [ApiWorkshopController, AdminWorkshopController],
  providers: [WorkshopService],
  exports: [WorkshopService],
})
export class WorkshopModule {}
