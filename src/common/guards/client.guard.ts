import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ActiveStatus, UserRole } from '../enums';

export class ClientGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();

    if (
      request.user &&
      request.user?.role === UserRole.CLIENT &&
      request.user?.status !== ActiveStatus.BLOCKED
    ) {
      return true;
    }

    return false;
  }
}
