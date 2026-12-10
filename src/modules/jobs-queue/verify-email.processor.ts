import { InjectRedis } from '@nestjs-modules/ioredis';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import * as ejs from 'ejs';
import { randomBytes } from 'node:crypto';
import { sendMail } from '../../utils/sendMail';

@Processor('verify-email')
export class VerifyEmailProcessor extends WorkerHost {
  constructor(
    private readonly configService: ConfigService,
    @InjectRedis() private readonly redis: any
  ) {
    super();
  }

  async process(job: any): Promise<any> {
    try {
      console.log(`Processing email verification job ${job.id} for post ${job.data}`);
      const { email, userId } = job.data;
      const verifyEmailToken = randomBytes(32).toString('hex');
      const htmlBody = await new Promise<string>((resolve, reject) => {
              ejs.renderFile(
                'src/assets/templates/verify-email.ejs',
                {
                  verifyEmailUrl: `${this.configService.get('APP_URL')}:${this.configService.get('PORT')}/api/auth/verify-email/callback?token=${verifyEmailToken}&userId=${userId}`,
                },
                (err, html) => {
                  if (err) {
                    console.error('Error rendering email template:', err);
                    reject(err);
                  } else {
                    resolve(html);
                  }
                },
              );
            });

        await sendMail(email, 'Verify Your Email', htmlBody);
        console.log(`Email verification sent to ${email} for userId ${userId}`);
        await this.redis.set(`verify-email-token:${userId}`, `${verifyEmailToken}`, 'EX', 3600); //expire in 1 hour
    }catch (error) {
      log.error(`Error processing email verification job ${job.id}:`, error);
      throw error;
    }
  }
}
