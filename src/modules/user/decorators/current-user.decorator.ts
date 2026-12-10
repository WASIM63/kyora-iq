import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { User } from '../entities/user.entity';

export const CurrentUser = createParamDecorator(
  (data: never, context: ExecutionContext): User | undefined => {
    const request: Request = context.switchToHttp().getRequest<Request>();
    return request.user as User | undefined;
  },
);
