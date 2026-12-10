import { Test, TestingModule } from '@nestjs/testing';
import { PlatformConfigService } from './platform-config.service';

describe('PlatformConfigService', () => {
  let service: PlatformConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlatformConfigService],
    }).compile();

    service = module.get<PlatformConfigService>(PlatformConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
