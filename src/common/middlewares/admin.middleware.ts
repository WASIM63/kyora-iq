import { NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

export class AdminMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    res.locals.errors = req?.flash('errors');
    res.locals.old = req.flash('old');
    res.locals.toast = req?.flash('toast');
    res.locals.user = {
      name: req.user?.name,
      email: req.user?.email,
      profilePicture: req.user?.profilePicture,
      role: req.user?.role,
      id: req.user?.id,
    };

    // console.log(
    //   new Date().toISOString(),
    //   '🔥🔥',
    //   req.method,
    //   req.path,
    //   res.locals.toast,
    //   req.headers.referer ?? '',
    // );

    return next();
  }
}
