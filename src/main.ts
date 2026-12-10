/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';
import { join } from 'path';

import * as methodOverride from 'method-override';
import * as session from 'express-session';
import * as cookieParser from 'cookie-parser';
import * as flash from 'connect-flash';
import * as i18n from 'i18n-express';
import { log } from './utils/logger'; // adjust path as needed
import { Logger } from 'winston';
import * as admin from 'firebase-admin';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fileUpload = require('express-fileupload');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const expressLayouts = require('express-ejs-layouts');
declare global {
  // Add this to make log available everywhere
  var log: Logger;
}
async function bootstrap() {
  admin.initializeApp({
    credential: admin.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY,
    }),
  });

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'warn', 'debug', 'verbose'],
    rawBody: true,
  });

  app.use(methodOverride('_method'));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (error) => {
        throw new UnprocessableEntityException(error);
      },
    }),
  );

  // Uploaded file path
  app.useStaticAssets(join(__dirname, '../uploads'));

  // Set up view engine
  app.useStaticAssets(join(__dirname, '..', 'public'));
  // app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');

  app.use(cookieParser());
  app.set('layout', 'layouts/layout');
  app.use(expressLayouts);
  app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: true,
      // cookie: {
      //   httpOnly: true,
      //   secure: process.env.APP_ENV == 'production',
      //   sameSite: true,
      //   maxAge: 24 * 60 * 60 * 1000,
      // },
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  (global as any).log = log;
  app.use(flash());

  app.use(
    i18n({
      translationsPath: join(__dirname, '..', 'i18n'),
      siteLangs: ['ar', 'ch', 'en', 'fr', 'ru', 'it', 'gr', 'sp'],
      textsVarName: 'translation',
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`http://localhost:${port}`);
}
void bootstrap();
