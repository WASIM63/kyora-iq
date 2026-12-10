import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  Injectable,
  NotFoundException,
  RequestTimeoutException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { randomBytes, scrypt as _scrypt, randomUUID, UUID } from 'crypto';
import { promisify } from 'util';
import { RegisterDto } from './dto/request/register.dto';
import { JwtService } from '@nestjs/jwt';
import { OauthAccessTokenService } from '../oauth-access-token/oauth-access-token.service';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { ChangePasswordDto } from './dto/request/change-password.dto';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { ResetPasswordDto } from './dto/request/reset-password.dto';
import { User } from '../user/entities/user.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ActiveStatus } from '../../common/enums';
import { FirebaseLoginDto } from './dto/request/firebase-login.dto';
import { getAuth } from 'firebase-admin/auth';

const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private oauthAccessTokenService: OauthAccessTokenService,
    private configService: ConfigService,
    @InjectRedis() private readonly redis: Redis,
    @InjectQueue('forgot-password-email') private forgotEmailQueue: Queue,
    @InjectQueue('verify-email') private verifyEmailQueue: Queue,
  ) {}

  async firebaseLogin(body: FirebaseLoginDto) {
    console.log('EMULATOR HOST:', process.env.FIREBASE_AUTH_EMULATOR_HOST);
    const firebaseUser = await getAuth().verifyIdToken(body.firebaseToken);
    if (!firebaseUser)
      throw new UnauthorizedException('Invalid Firebase token');

    let user = await this.userService.findOneByEmail(firebaseUser.uid);
    if (!user) {
      // Create a new user if they don't exist
      user = await this.userService.create({
        email: firebaseUser.uid,
        name: firebaseUser.name || 'User',
        isEmailVerified: firebaseUser.email_verified || false,
        provider: firebaseUser.firebase.sign_in_provider as any,
        firebaseUId: firebaseUser.uid,
      });
    }
    const accessToken = await this.generateAccessToken(user);
    return { ...user, accessToken };
  }

  async login(email: string, password: string) {
    const user: Promise<User | null> = this.validateUser(email, password);
    if (user === null) throw new UnauthorizedException('Invalid credentials!');
    return user;
  }

  async register(body: RegisterDto) {
    const user = await this.userService.findOneByEmail(body.email);
    if (user)
      throw new BadRequestException('User already exists, please login');

    const salt = randomBytes(8).toString('hex');
    const hash = ((await scrypt(body.password, salt, 32)) as Buffer).toString(
      'hex',
    );
    body.password = `${salt}.${hash}`;

    const newUser = await this.userService.create(body);
    newUser.accessToken = await this.generateAccessToken(newUser);
    return newUser;
  }

  async generateAccessToken(user: Partial<User>) {
    const expiresInConfig = this.configService.get<string>(
      'passport.signOptions.expiresIn',
      '180d',
    );
    const expiresInStr = expiresInConfig;

    const payload = {
      sub: user.id,
      tokenId: randomUUID(),
      expiresAt: new Date(Date.now() + this.parseExpiresIn(expiresInStr)),
    };

    const accessToken = this.jwtService.sign(payload);

    await this.oauthAccessTokenService.createAccessToken({
      userId: user.id as string,
      tokenId: payload.tokenId,
      expiresAt: payload.expiresAt,
    });

    return accessToken;
  }

  revokeToken(req: Request) {
    // Extract token string from Authorization header
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      throw new Error('No access token found in request');
    }

    const validateJwtPayload = (payload: unknown) => {
      if (
        typeof payload === 'object' &&
        payload !== null &&
        'tokenId' in payload &&
        typeof payload['tokenId'] === 'string' &&
        'sub' in payload &&
        typeof payload['sub'] === 'string'
      ) {
        return {
          sub: payload['sub'],
          tokenId: payload['tokenId'],
          iat: payload['iat'] as number | undefined,
          exp: payload['exp'] as number | undefined,
        };
      }
      throw new Error('Invalid JWT payload');
    };

    const decodeJwt = (token: string): Record<string, unknown> => {
      const decoded = this.jwtService.decode(token);

      if (!decoded || typeof decoded !== 'object') {
        throw new Error('Failed to decode JWT');
      }

      return decoded as Record<string, unknown>;
    };

    const payload = decodeJwt(token);
    const jwtPayload = validateJwtPayload(payload);

    if (!req.user || typeof req.user.id !== 'string') {
      throw new Error('Invalid user information in request');
    }
    return this.oauthAccessTokenService.revokeAccessToken(
      req.user.id,
      jwtPayload.tokenId,
    );
  }

  async validateToken(user: User, tokenId: string): Promise<boolean> {
    try {
      const token = await this.oauthAccessTokenService.getUserToken(
        user.id,
        tokenId,
      );
      // If token exists in database, validate it
      if (token) {
        if (token.expiresAt > new Date() && !token.revoked) {
          return true;
        }
        return false;
      }
      // Fallback: If no token record exists but tokenId is present,
      // allow access (backward compatibility with previously generated tokens)
      return false;
    } catch (error) {
      console.error('Error validating token:', error);
      // Fallback to allow access on database errors
      return true;
    }
  }

  public async validateUser(email: string, password: string) {
    const user = await this.userService.findOneByEmail(email);
    if (!user) return null;
    if (user.status === ActiveStatus.BLOCKED && user.lockedUntil == null) {
      throw new ForbiddenException(
        'Your account has been blocked. Please contact support for assistance.',
      );
    } else if (
      user.status === ActiveStatus.BLOCKED ||
      (user.lockedUntil && user.lockedUntil > new Date())
    ) {
      throw new ForbiddenException(
        `Your account has been locked due to multiple failed login attempts. Please try again after ${Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000)} minutes.`,
      );
    }
    const [salt, storedHash] = user.password.split('.');
    const hash = (await scrypt(password, salt, 32)) as Buffer;

    if (hash.toString('hex') !== storedHash) {
      const failedAttempts =
        Number((await this.redis.get(`failed-login-attempts:${email}`)) || 0) +
        1;

      await this.redis.set(
        `failed-login-attempts:${email}`,
        failedAttempts,
        'EX',
        1800, // 30 minutes
      );

      if (failedAttempts && failedAttempts >= 3) {
        await this.userService.update(user.id, {
          lockedUntil: new Date(Date.now() + 30 * 60 * 1000),
        }); // Lock for 30 mins
        await this.redis.del(`failed-login-attempts:${email}`);
        throw new ForbiddenException(
          'Your account has been locked due to multiple failed login attempts. Please try again after 30 minutes.',
        );
      }
      throw new ForbiddenException(
        `Invalid credentials! Remaining attempts: ${3 - failedAttempts}.`,
      );
    }

    this.redis.del(`failed-login-attempts:${email}`);
    return user;
  }

  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 180 * 24 * 60 * 60 * 1000;
    const value = parseInt(match[1], 10);
    switch (match[2]) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return 180 * 24 * 60 * 60 * 1000;
    }
  }

  async changePassword(body: ChangePasswordDto, userId: string) {
    const user = await this.userService.findOne(userId);
    if (!user) throw new NotFoundException('User not found!');

    const [salt, storedHash] = user.password.split('.');
    const hash = (await scrypt(body.currentPassword, salt, 32)) as Buffer;
    if (hash.toString('hex') !== storedHash) {
      throw new BadRequestException('Incorrect current password!');
    }

    const newSalt = randomBytes(8).toString('hex');
    const newHash = (
      (await scrypt(body.newPassword, newSalt, 32)) as Buffer
    ).toString('hex');
    const newPassword = `${newSalt}.${newHash}`;

    await this.userService.update(user.id, { password: newPassword });
  }

  async sendOtp(email: string) {
    const user = await this.userService.findOneByEmail(email);
    if (!user) throw new NotFoundException('User not found with this email!');

    const count = await this.redis
      .get(`rateLimit-forgot-password:${email}`)
      .then((val) => (val ? parseInt(val) : 0));
    if (count && count > 2) {
      throw new HttpException(
        'Too many request! Please try after some time.',
        429,
      );
    }

    const ttl = await this.redis
      .get(`rateLimit-forgot-password:${email}`)
      .then((val) => (val ? parseInt(val) : 0));
    if (ttl && 600 - ttl <= 30) {
      throw new BadRequestException(
        `Please request OTP after ${ttl - 570} sec later!`,
      );
    }

    await this.redis.set(
      `rateLimit-forgot-password:${email}`,
      count ? count + 1 : 1,
      'EX',
      600,
    ); // retry after 10 mins
    try {
      await this.forgotEmailQueue.add(
        `forgot-password-email`,
        { email },
        { jobId: `forgot-password-${email}` },
      );
    } catch (error) {
      log.error(`Forgot password mail send job add failed ` + email);
    }
  }

  async reqVerifyEmail(user: User) {
    console.log('reqVerifyEmail called for user: ', user.email);
    if (user.isEmailVerified)
      throw new BadRequestException('Email is already verified.');

    const count = await this.redis
      .get(`rateLimit-verify-email:${user.email}`)
      .then((val) => (val ? parseInt(val) : 0));
    if (count && count > 2) {
      throw new HttpException(
        'Too many request! Please try after some time.',
        429,
      );
    }

    console.log(`Rate limit count for ${user.email}: ${count}`);

    const ttl = await this.redis
      .get(`rateLimit-verify-email:${user.email}`)
      .then((val) => (val ? parseInt(val) : 0));
    if (ttl && 600 - ttl <= 30) {
      throw new BadRequestException(
        `Please request OTP after ${ttl - 570} sec later!`,
      );
    }

    console.log(
      `Setting rate limit for ${user.email}: ${count ? count + 1 : 1}`,
    );

    await this.redis.set(
      `rateLimit-verify-email:${user.email}`,
      count ? count + 1 : 1,
      'EX',
      600,
    ); // retry after 10 mins

    console.log(`Adding verify email job for ${user.email}`);
    try {
      await this.verifyEmailQueue.add(
        `verify-email`,
        { email: user.email, userId: user.id },
        { jobId: `verify-email-${user.email}` },
      );
      console.log(`Verify email job added for ${user.email}`);
    } catch (error) {
      log.error(`Verify email failed ${user.email}`);
    }
  }

  async verifyEmail(token: string, userId: string) {
    const storedToken = await this.redis.get(`verify-email-token:${userId}`);
    if (!storedToken)
      throw new RequestTimeoutException('Verification link has expired!');
    const user = await this.userService.findOne(userId);
    if (!user) throw new NotFoundException('User not found!');
    if (storedToken !== token)
      throw new BadRequestException('Invalid verification link!');
    const updatedUser = await this.userService.update(user.id, {
      isEmailVerified: true,
    });
    return updatedUser;
  }

  async resetPassword(body: ResetPasswordDto, email: string) {
    const storedUser = await this.userService.findOneByEmail(email);
    if (!storedUser) throw new NotFoundException('User not found!');

    const storedOtp = await this.redis.get(`forgot-password-otp:${email}`);
    if (!storedOtp) throw new RequestTimeoutException('OTP has expired!');

    const salt = randomBytes(8).toString('hex');
    const hash = (
      (await scrypt(body.newPassword, salt, 32)) as Buffer
    ).toString('hex');
    body.newPassword = `${salt}.${hash}`;

    const updatedUser = await this.userService.update(storedUser.id, {
      password: body.newPassword,
      isEmailVerified: true,
    });
    return updatedUser;
  }
}
