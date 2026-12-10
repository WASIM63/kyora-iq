import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { SubscriptionService } from '../../subscription.service';
import { CreateSubscriptionDto } from '../../dto/req/create-subscription.dto';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { SubscriptionDetailsDto } from '../../dto/res/subscription-details.dto';
import { EmailVerifyGuard } from '../../../../common/guards/email-verify.guard';

@Controller('api/subscriptions')
@UseGuards(JwtAuthGuard, ClientGuard, EmailVerifyGuard)
export class ApiSubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post()
  @Serialize(SubscriptionDetailsDto)
  create(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
    @CurrentUser() user: User,
  ) {
    return this.subscriptionService.create(createSubscriptionDto, user.id);
  }

  @Delete()
  @Serialize()
  async remove(@CurrentUser() user: User) {
    await this.subscriptionService.remove(user.id);
    return {
      message: 'Subscription cancelled successfully',
    };
  }
}
