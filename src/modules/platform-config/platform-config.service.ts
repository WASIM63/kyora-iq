import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePlatformConfigDto } from './dto/create-platform-config.dto';
import { UpdatePlatformConfigDto } from './dto/update-platform-config.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PlatformConfig } from './entities/platform.entity';
import { Repository } from 'typeorm';
import { paginate, PaginateQuery } from 'nestjs-paginate';

@Injectable()
export class PlatformConfigService {
  constructor(
    @InjectRepository(PlatformConfig)
    private platformRepo: Repository<PlatformConfig>,
  ) {}

  async getPlatformConfig(key: string): Promise<PlatformConfig> {
    const config = await this.platformRepo.findOne({ where: { key } });
    if (!config) {
      throw new Error(`Platform config with key "${key}" not found`);
    }
    return config;
  }

  async create(createPlatformConfigDto: CreatePlatformConfigDto) {
    const existingConfig = await this.platformRepo.findOne({
      where: { key: createPlatformConfigDto.key },
    });
    if (existingConfig) {
      throw new Error(
        `Platform config with key "${createPlatformConfigDto.key}" already exists`,
      );
    }
    const config = this.platformRepo.create(createPlatformConfigDto);
    return this.platformRepo.save(config);
  }

  async findAll(query: PaginateQuery, where?: any) {
    const result = await paginate(query, this.platformRepo, {
      sortableColumns: ['createdAt', 'key', 'value'],
      searchableColumns: ['key', 'value'],
      defaultSortBy: [['key', 'ASC']],
      defaultLimit: 50,
      maxLimit: 100,
    });
    return result;
  }

  async findOne(id: string) {
    return this.platformRepo.findOne({ where: { id } });
  }

  async update(id: string, updatePlatformConfigDto: UpdatePlatformConfigDto) {
    const config = await this.platformRepo.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`Platform config with id "${id}" not found`);
    }
    return this.platformRepo.update(id, updatePlatformConfigDto);
  }

  async remove(id: string) {
    const config = await this.platformRepo.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`Platform config with id "${id}" not found`);
    }
    await this.platformRepo.softRemove({ id });
  }
}
