import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import { AuthService } from '../auth.service';
import { ActiveStatus } from '../../../common/enums';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private userService: UserService,
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'passport.secret',
        'defaultSecret',
      ),
    });
  }

  async validate(payload: { sub: string; tokenId: string }) {
    const user = await this.userService.findOne(payload.sub);

    if (!user) {
      throw new UnauthorizedException('Authentication failed.');
    }

    const isLocked =
      user.lockedUntil != null && user.lockedUntil.getTime() > Date.now();

    if (user.status === ActiveStatus.BLOCKED || isLocked) {
      throw new ForbiddenException(
        'Your account has been blocked. Please contact support.',
      );
    }

    const isValidToken = await this.authService.validateToken(
      user,
      payload.tokenId,
    );

    if (!isValidToken) {
      throw new UnauthorizedException('Invalid or expired token.');
    }

    return user;
  }
}
