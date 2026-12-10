import { Test, TestingModule } from '@nestjs/testing';
import { JobsQueueController } from './jobs-queue.controller';
import { JobsQueueService } from './jobs-queue.service';

describe('JobsQueueController', () => {
  let controller: JobsQueueController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobsQueueController],
      providers: [JobsQueueService],
    }).compile();

    controller = module.get<JobsQueueController>(JobsQueueController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
