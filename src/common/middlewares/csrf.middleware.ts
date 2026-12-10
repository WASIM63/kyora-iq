import { ForbiddenException, Inject, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { CsrfService } from '../services/csrf.service';

export class CsrfMiddleware implements NestMiddleware {
  constructor(@Inject(CsrfService) private readonly csrfService: CsrfService) {}
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.session?.csrfToken) {
      if (req.session) {
        req.session.csrfToken = this.csrfService.generateToken();
      }
    }
    res.locals.csrfToken = req?.session?.csrfToken;
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) {
      return next();
    }

    const submittedCsrfToken =
      req.body?._csrf ||
      req?.headers['X-CSRF-Token'] ||
      req?.headers['x-csrf-token'];
    if (!submittedCsrfToken) throw new ForbiddenException('Invalid CSRF token');

    return next();
  }
}
