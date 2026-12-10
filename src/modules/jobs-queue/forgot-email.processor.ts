import { Processor, WorkerHost } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { Job } from 'bullmq';
import { sendMail } from '../../utils/sendMail';
import * as ejs from 'ejs';
import { InjectRedis } from '@nestjs-modules/ioredis';

@Processor('forgot-password-email')
export class ForgotEmailProcessor extends WorkerHost {
  constructor(private readonly configService: ConfigService, 
    @InjectRedis() private readonly redis: any
  ) {
    super();
  }
  async process(job: Job, token?: string): Promise<any> {
    try {
      console.log(`Processing email job ${job.id} for post ${job.data}`);
      const { email } = job.data;
      const generatedOtp = Math.floor(100000 + Math.random() * 900000);
      const htmlBody = await new Promise<string>((resolve, reject) => {
              ejs.renderFile(
                'src/assets/templates/forgot-password.ejs',
                {
                  otp: generatedOtp,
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

      await sendMail(email, 'Forgot Password', htmlBody);
      await this.redis.set(`forgot-password-otp:${email}`, `${generatedOtp}`, 'EX', 300); //expire in 5 mins
      return {
        message: 'Email sent successfully',
        jobId: job.id,
      };
    } catch (error) {
      console.error(`Error processing email job ${job.id}:`, error);
      throw error;
    }
  }
}
