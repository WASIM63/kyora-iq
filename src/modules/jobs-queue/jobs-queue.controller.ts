import { Controller } from '@nestjs/common';
import { JobsQueueService } from './jobs-queue.service';

@Controller()
export class JobsQueueController {
  constructor(private readonly jobsQueueService: JobsQueueService) {}
}
