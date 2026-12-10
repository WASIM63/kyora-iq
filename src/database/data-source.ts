import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { OAuthAccessToken } from '../modules/oauth-access-token/oauth-access-token.entity';
import { User } from '../modules/user/entities/user.entity';
import { Consultant } from '../modules/user/entities/consultant.entity';
import { Category } from '../modules/category/entities/category.entity';
import { PromoCode } from '../modules/promo-code/entities/promo-code.entity';
import { Booking } from '../modules/booking/entities/booking.entity';
import { Payment } from '../modules/payment/entities/payment.entity';
import { PlatformConfig } from '../modules/platform-config/entities/platform.entity';
import { Review } from '../modules/review/entities/review.entity';
import { Workshop } from '../modules/workshop/entities/workshop.entity';
import { Dispute } from '../modules/dispute/entities/dispute.entity';
import { Subscription } from '../modules/subscription/entities/subscription.entity';
import { Notification } from '../modules/notification/entities/notification.entity';

// we can't access configService directly here because this file is loaded before the AppModule
dotenv.config();

export const AppDataSource = new DataSource({
  type: process.env.DB_CONNECTION as any,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT as unknown as number,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: false, //configService.get<boolean>('database.synchronize', false),
  entities: [
    User,
    OAuthAccessToken,
    Category,
    Consultant,
    PlatformConfig,
    PromoCode,
    Booking,
    Payment,
    Review,
    Workshop,
    Dispute,
    Subscription,
    Notification,
  ],
  migrations: [__dirname + '/migrations/*.ts'],
  // logging: true,
  // logging: 'all', //for sql queries logging
});
