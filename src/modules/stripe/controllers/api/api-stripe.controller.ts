import { Controller, Headers, Post, Req } from '@nestjs/common';
import { StripeService } from '../../stripe.service';
import { Request } from 'express';

@Controller('api/stripe')
export class ApiStripeController {
  constructor(private readonly stripeService: StripeService) {}

  @Post('webhook')
  async handleWebhook(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string,
  ) {
    return this.stripeService.handleWebhookEvent(
      (req as Request & { rawBody: Buffer }).rawBody,
      signature,
    );
  }
}
