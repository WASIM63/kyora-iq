import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { PaymentService } from '../../payment.service';
import { PaymentDetailsDto } from '../../dto/res/payment-details.dto';


@Controller('api/payments')
@UseGuards(JwtAuthGuard)
export class ApiPaymentController {
  constructor(
    private readonly paymentService: PaymentService,
  ) {}

  @Post('bookings/:bookingUId')
  @Serialize(PaymentDetailsDto)
  @UseGuards(ClientGuard)
  async getPaymentLink(@Param('bookingUId') bookingUId: string) {
    const payment = await this.paymentService.getPaymentLink(bookingUId);
    return payment;
  }
}
