import {
  BadRequestException,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { plainToInstance } from 'class-transformer';
import { LoginDto } from '../../modules/auth/dto/request/login.dto';
import { validateSync } from 'class-validator';
import { Observable } from 'rxjs';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const { email, password } = request.body;

    const dto = plainToInstance(LoginDto, { email, password });
    const errors = validateSync(dto);
    if (errors.length > 0) throw new BadRequestException(errors);
    

    return super.canActivate(context);
  }
}
