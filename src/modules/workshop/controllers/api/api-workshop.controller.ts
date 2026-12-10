import { Controller, Get, UseGuards } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { WorkshopService } from '../../workshop.service';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { WorkshopDetailsDto } from '../../dto/res/workshop-details.dto';
import { SubscriptionGuard } from '../../../../common/guards/subscription.guard';
import { EmailVerifyGuard } from '../../../../common/guards/email-verify.guard';

@Controller('api/workshops')
@UseGuards(JwtAuthGuard, EmailVerifyGuard)
export class ApiWorkshopController {
  constructor(private readonly workshopService: WorkshopService) {}

  @Get()
  @UseGuards(ClientGuard, SubscriptionGuard)
  @Serialize()
  async findAll(@Paginate() query: PaginateQuery) {
    const result = await this.workshopService.findAll(query);
    return {
      message: 'Workshops fetched successfully',
      payload: {
        ...result,
        data: result.data.map((workshop) =>
          plainToInstance(WorkshopDetailsDto, workshop, {
            excludeExtraneousValues: true,
          }),
        ),
      },
    };
  }
}
