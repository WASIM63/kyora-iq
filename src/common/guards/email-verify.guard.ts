import {
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

export class EmailVerifyGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    if (request.user && request.user?.isEmailVerified) {
      return true;
    }

    throw new UnauthorizedException('Email not verified');
  }
}
