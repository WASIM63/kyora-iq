import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';
import { UserService } from '../../modules/user/user.service';
import * as crypto from 'crypto';
import { UserRole } from '../enums';

@Injectable()
export class AppMiddleware implements NestMiddleware {
  constructor(private readonly userService: UserService) {}
  async use(req: Request, res: Response, next: (error?: any) => void) {
    console.log('Request Path:', req.path);
    const user = req.session?.userId
      ? await this.userService.findOne(req.session.userId)
      : null;

    if (user && req?.path?.includes('/api/') && user.role === UserRole.ADMIN) {
      res.redirect('/login');
      return false;
    }

    req.user = user;
    req.requestId = crypto.randomUUID();

    next();
  }
}
