import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';

@Injectable()
export class PublicGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const xApiKey = request.headers['x-api-key'];

    if (xApiKey !== this.config.get<string>('X_API_KEY')) {
      throw new UnauthorizedException('Unautorized!');
    }

    return true;
  }
}
