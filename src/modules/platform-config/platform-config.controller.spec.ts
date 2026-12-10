import { Test, TestingModule } from '@nestjs/testing';
import { PlatformConfigController } from './platform-config.controller';
import { PlatformConfigService } from './platform-config.service';

describe('PlatformConfigController', () => {
  let controller: PlatformConfigController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlatformConfigController],
      providers: [PlatformConfigService],
    }).compile();

    controller = module.get<PlatformConfigController>(PlatformConfigController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
