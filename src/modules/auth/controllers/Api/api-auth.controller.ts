import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  NotFoundException,
  Patch,
  Session,
  Query,
} from '@nestjs/common';
import { RegisterDto } from '../../dto/request/register.dto';
import { UserAuthDto } from '../../dto/response/user-auth.dto';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { AuthService } from '../../auth.service';
import { LoginDto } from '../../dto/request/login.dto';
import { CurrentUser } from '../../../../modules/user/decorators/current-user.decorator';
import { LocalAuthGuard } from '../../../../common/guards/local-auth.guard';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { Request as ExpressRequest } from 'express';
import { ChangePasswordDto } from '../../dto/request/change-password.dto';
import { ForgotPasswordDto } from '../../dto/request/forgot-password.dto';
import { ResetPasswordDto } from '../../dto/request/reset-password.dto';
import { PublicGuard } from '../../../../common/guards/public.guard';
import { User } from '../../../../modules/user/entities/user.entity';
import { UserRegisterDetailsDto } from '../../dto/response/user-register-details.dto';
import { NotificationService } from '../../../notification/notification.service';
import { NotificationType } from '../../../../common/enums';
import { FirebaseLoginDto } from '../../dto/request/firebase-login.dto';
import { Throttle } from '@nestjs/throttler';

@Controller('api/auth')
export class ApiAuthController {
  constructor(
    private authService: AuthService,
    private readonly notificationService: NotificationService,
  ) {}

  @Post('firebase-login')
  @UseGuards(PublicGuard)
  @Serialize(UserAuthDto)
  async firebaseLogin(@Body() body: FirebaseLoginDto) {
    const user = await this.authService.firebaseLogin(body);
    return { message: 'Logged in successfully!', payload: user };
  }

  @Post('register')
  @UseGuards(PublicGuard)
  @Serialize(UserRegisterDetailsDto)
  async register(@Body() body: RegisterDto) {
    log.info('Signup hit ' + body.email);
    const user = await this.authService.register(body);
    return { message: 'Account created successfully!', payload: user };
  }

  @Post('login')
  @UseGuards(PublicGuard, LocalAuthGuard)
  @Serialize(UserAuthDto)
  async login(@Body() body: LoginDto, @CurrentUser() user: User) {
    log.info('login hit ' + user.id);
    user.accessToken = await this.authService.generateAccessToken(user);
    return { message: 'Logged in successfully!', payload: user };
  }

  @Get('whoami')
  @Serialize(UserAuthDto)
  @UseGuards(JwtAuthGuard)
  whoAmI(@CurrentUser() user: User) {
    return user;
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @Serialize()
  async changePassword(
    @Body() body: ChangePasswordDto,
    @CurrentUser() user: User,
  ) {
    await this.authService.changePassword(body, user.id);
    await this.notificationService.create(
      {
        type: NotificationType.SYSTEM,
        message: 'Your password has been changed.',
      },
      user.id,
    );
    return {
      message: 'Password has been changed successfully.',
    };
  }

  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @Post('forgot-password')
  @UseGuards(PublicGuard)
  @Serialize()
  async sendOtp(@Body() body: ForgotPasswordDto, @Session() session: any) {
    await this.authService.sendOtp(body?.email);
    session.resetEmail = body?.email;
    return { message: `OTP has been sent to ${body?.email}` };
  }

  @Patch('reset-password')
  @Serialize(UserAuthDto)
  @UseGuards(PublicGuard)
  async resetPassword(@Body() body: ResetPasswordDto, @Session() session: any) {
    if (!session.resetEmail) throw new NotFoundException('Session not found!');
    const updatedUser = await this.authService.resetPassword(
      body,
      session.resetEmail,
    );
    delete session.resetEmail;
    updatedUser.accessToken = (await this.authService.generateAccessToken(
      updatedUser,
    )) as string;

    await this.notificationService.create(
      {
        type: NotificationType.SYSTEM,
        message: 'Your password has been reset.',
      },
      updatedUser.id,
    );
    return updatedUser;
  }

  @Get('verify-email')
  @Serialize()
  @UseGuards(JwtAuthGuard)
  async verifyEmail(@CurrentUser() user: User) {
    console.log('verify email hit ' + user.email);
    await this.authService.reqVerifyEmail(user);
    return `Email has been sent to ${user.email}`;
  }

  @Get('verify-email/callback')
  @Serialize()
  async verifyEmailCallback(
    @Query('token') token: string,
    @Query('userId') userId: string,
  ) {
    await this.authService.verifyEmail(token, userId);
    await this.notificationService.create(
      {
        type: NotificationType.SYSTEM,
        message: 'Your email has been verified.',
      },
      userId,
    );
    return 'Email has been verified successfully.';
  }

  @Post('logout')
  @Serialize()
  @UseGuards(JwtAuthGuard)
  async logout(@Request() req: ExpressRequest) {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      await this.authService.revokeToken(req);
    }
    log.info('Logout hit ' + token);
    return { message: 'logout successfully!', payload: null };
  }
}
