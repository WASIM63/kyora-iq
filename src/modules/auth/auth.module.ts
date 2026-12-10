import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { LocalStrategy } from './strategies/local.strategy';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ApiAuthController } from './controllers/Api/api-auth.controller';
import { OauthAccessTokenModule } from '../oauth-access-token/oauth-access-token.module';
import { BullModule } from '@nestjs/bullmq';
import { NotificationModule } from '../notification/notification.module';
import { AdminAuthController } from './controllers/Web/admin-auth.controller';
import * as admin from 'firebase-admin';

@Module({
  controllers: [ApiAuthController, AdminAuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,

  ],
  imports: [
    ConfigModule,
    forwardRef(() => UserModule),
    PassportModule,
    OauthAccessTokenModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('passport.secret', 'defaultSecret'),
        signOptions: {
          expiresIn: configService.get(
            'passport.signOptions.expiresIn',
            '180d',
          ),
        },
      }),
    }),
    BullModule.registerQueue(
      {
        name: 'forgot-password-email',
      },
      {
        name: 'verify-email',
      },
    ),
    NotificationModule,
  ],
})
export class AuthModule {}
