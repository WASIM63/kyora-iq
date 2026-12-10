import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';

@Controller('web/stripe')
export class StripeCallbackController {
  constructor() {}

  @Get('success')
  async success(
    @Param('session_id') sessionId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    console.log(
      'Stripe success callback called with sessionId:',
      sessionId,
      'Referer:',
      req.headers.referer,
    );
    if (
      (req.headers.referer &&
        req.headers.referer.startsWith('https://checkout.stripe.com/')) ||
      1
    ) {
      return res.render('stripe/success.ejs', {
        title: 'Payment Success',
        page_title: 'Payment Success',
        folder: 'Stripe',
        layout: 'layouts/layout-without-nav',
        path: 'web/stripe/success',
        data: {
          sessionId: sessionId,
        },
        message: [],
        error: [],
        toast: [],
      });
    }
  }
  @Get('cancel')
  async cancel(
    @Param('session_id') sessionId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    console.log(
      'Stripe cancel callback called with sessionId:',
      sessionId,
      'Referer:',
      req.headers.referer,
    );
    if (
      (req.headers.referer &&
        req.headers.referer.startsWith('https://checkout.stripe.com/')) ||
      1
    ) {
      return res.render('stripe/cancel.ejs', {
        title: 'Payment Cancelled',
        page_title: 'Payment Cancelled',
        folder: 'Stripe',
        layout: 'layouts/layout-without-nav',
        path: 'web/stripe/cancel',
        data: {
          sessionId: sessionId,
        },
        message: [],
        error: [],
        toast: [],
      });
    }
  }
}
