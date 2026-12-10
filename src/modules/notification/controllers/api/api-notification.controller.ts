import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { NotificationService } from '../../notification.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { NotificationDetailsDto } from '../../dto/res/notification-details.dto';
import { plainToInstance } from 'class-transformer';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';

@Controller('api/notifications')
@UseGuards(JwtAuthGuard)
export class ApiNotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @Serialize()
  async findAll(@Paginate() query: PaginateQuery, @CurrentUser() user: User) {
    const where = { user: { id: user.id } };
    const result = await this.notificationService.findAll(query, where);
    return {
      message: 'Notifications fetched successfully',
      payload: {
        ...result,
        data: result.data.map((notification) =>
          plainToInstance(NotificationDetailsDto, notification, {
            excludeExtraneousValues: true,
          }),
        ),
      },
    };
  }

  @Patch(':id')
  @Serialize()
  async markAsRead(@Param('id') id: string, @CurrentUser() user: User) {
    await this.notificationService.markAsRead(id, user.id);
    return 'Notification marked as read successfully';
  }
}
