import { Module } from '@nestjs/common';
import { JobsQueueService } from './jobs-queue.service';
import { JobsQueueController } from './jobs-queue.controller';
import { ForgotEmailProcessor } from './forgot-email.processor';
import { VerifyEmailProcessor } from './verify-email.processor';
import { BullModule } from '@nestjs/bullmq';

@Module({
  controllers: [JobsQueueController],
  providers: [JobsQueueService, ForgotEmailProcessor, VerifyEmailProcessor],
  
})
export class JobsQueueModule {}
