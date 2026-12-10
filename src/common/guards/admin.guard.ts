import { CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '../enums';

export class AdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();

    if (request.user && request.user?.role === UserRole.ADMIN) {
      return true;
    }

    res.redirect('/admin/login');
    throw new UnauthorizedException();
  }
}
