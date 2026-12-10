import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from '../../database/data-source';
import { ConfigModule, ConfigService } from '@nestjs/config';
import databaseConfig from '../../config/database.config';
import passportConfig from '../../config/passport.config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { RedisModule } from '@nestjs-modules/ioredis';
import { OauthAccessTokenModule } from '../oauth-access-token/oauth-access-token.module';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { GlobalExceptionFilter } from '../../common/filters/custome-httpException.filter';
import { AppMiddleware } from '../../common/middlewares/app.middleware';
import { BullModule } from '@nestjs/bullmq';
import { JobsQueueModule } from '../jobs-queue/jobs-queue.module';
import { BookingModule } from '../booking/booking.module';
import { PlatformConfig } from '../platform-config/entities/platform.entity';
import { PaymentModule } from '../payment/payment.module';
import { PromoCodeModule } from '../promo-code/promo-code.module';
import { ReviewModule } from '../review/review.module';
import { CategoryModule } from '../category/category.module';
import { WorkshopModule } from '../workshop/workshop.module';
import { DisputeModule } from '../dispute/dispute.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { Consultant } from '../user/entities/consultant.entity';
import { NotificationModule } from '../notification/notification.module';
import { PlatformConfigModule } from '../platform-config/platform-config.module';
import { Workshop } from '../workshop/entities/workshop.entity';
import { Dispute } from '../dispute/entities/dispute.entity';
import { Booking } from '../booking/entities/booking.entity';
import { User } from '../user/entities/user.entity';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AdminMiddleware } from '../../common/middlewares/admin.middleware';
import { CsrfService } from '../../common/services/csrf.service';
import { CsrfMiddleware } from '../../common/middlewares/csrf.middleware';
import { StripeModule } from '../stripe/stripe.module';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 20,
        },
      ],
    }),
    TypeOrmModule.forFeature([
      PlatformConfig,
      Consultant,
      Booking,
      Dispute,
      Workshop,
      User,
    ]),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/', // This serves files from the root path
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [databaseConfig, passportConfig],
    }),
    RedisModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'single',
        url: config.get('REDIS_URL'),
      }),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.get<string>('REDIS_URL'),
        },
      }),
    }),
    TypeOrmModule.forRoot(AppDataSource.options),
    AuthModule,
    UserModule,
    OauthAccessTokenModule,
    JobsQueueModule,
    BookingModule,
    PaymentModule,
    PromoCodeModule,
    ReviewModule,
    CategoryModule,
    WorkshopModule,
    DisputeModule,
    SubscriptionModule,
    NotificationModule,
    PlatformConfigModule,
    StripeModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    CsrfService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AppMiddleware)
      .exclude('assets/*path', 'favicon.ico')
      .forRoutes({ path: '*path', method: RequestMethod.ALL });

    consumer
      .apply(AdminMiddleware, CsrfMiddleware)
      .exclude('assets/*path', 'favicon.ico')
      .forRoutes({ path: 'admin/*path', method: RequestMethod.ALL });
  }
}
