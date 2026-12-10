import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { PromoCodeService } from '../../promo-code.service';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { PromoCodeDetailsDto } from '../../dto/res/promo-code-details.dot';

@Controller('api/promo-codes')
@UseGuards(JwtAuthGuard)
export class PromoCodeController {
  constructor(private readonly promoCodeService: PromoCodeService) {}

  @Get()
  @UseGuards(ClientGuard)
  @Serialize(PromoCodeDetailsDto)
  async findAll(@CurrentUser() user: User) {
    const promoCodes = await this.promoCodeService.fetchPromoCodeForUsers(
      user.id,
    );
    return promoCodes;
  }
}
