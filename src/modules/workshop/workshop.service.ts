import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Workshop } from './entities/workshop.entity';
import { Repository } from 'typeorm';
import { paginate, PaginateQuery } from 'nestjs-paginate';
import { CreateWorkshopDto } from './dto/req/create-workshop.dto';
import { UpdateWorkshopDto } from './dto/req/update-workshop.dto';

@Injectable()
export class WorkshopService {
  constructor(
    @InjectRepository(Workshop)
    private readonly workshopRepo: Repository<Workshop>,
  ) {}

  async create(createWorkshopDto: CreateWorkshopDto) {
    if (
      createWorkshopDto.scheduledAt &&
      createWorkshopDto.scheduledAt < new Date()
    ) {
      throw new BadRequestException('Invalid scheduled date');
    }
    const workshop = this.workshopRepo.create({
      ...createWorkshopDto,
      endAt: new Date(
        createWorkshopDto.scheduledAt.getTime() +
          createWorkshopDto.durationMinutes * 60000,
      ),
    });
    return this.workshopRepo.save(workshop);
  }

  async findAll(query: PaginateQuery, where?: any) {
    const qb = this.workshopRepo.createQueryBuilder('workshop');

    const now = new Date();
    const rawSearch = (query.search || '').trim().toLowerCase();

    const statusKeywords = ['upcoming', 'live', 'completed', 'cancelled'];
    const isStatusSearch = statusKeywords.includes(rawSearch);

    if (isStatusSearch) {
      if (rawSearch === 'upcoming') {
        qb.andWhere('workshop.scheduledAt > :now', { now });
      } else if (rawSearch === 'live') {
        qb.andWhere('workshop.scheduledAt <= :now', { now }).andWhere(
          `workshop."scheduledAt" + (workshop."durationMinutes" || ' minutes')::interval > :now`,
          { now },
        );
      } else if (rawSearch === 'completed') {
        qb.andWhere(
          `workshop."scheduledAt" + (workshop."durationMinutes" || ' minutes')::interval <= :now`,
          { now },
        );
      } else if (rawSearch === 'cancelled') {
        qb.andWhere('workshop.cancelled = true');
      }
      query.search = undefined;
    }

    const result = await paginate(query, qb, {
      sortableColumns: [
        'createdAt',
        'scheduledAt',
        'topic',
        'durationMinutes',
        'endAt',
      ],
      searchableColumns: ['topic', 'description'],
      defaultSortBy: [['scheduledAt', 'DESC']],
      defaultLimit: 10,
      maxLimit: 50,
    });

    return result;
  }

  findOne(id: string) {
    return this.workshopRepo.findOne({ where: { id } });
  }

  async update(id: string, updateWorkshopDto: UpdateWorkshopDto) {
    if (
      updateWorkshopDto.scheduledAt &&
      updateWorkshopDto.scheduledAt < new Date()
    ) {
      throw new BadRequestException('Invalid scheduled date');
    }
    await this.workshopRepo.update(id, {
      ...updateWorkshopDto,
      endAt:
        updateWorkshopDto.scheduledAt && updateWorkshopDto.durationMinutes
          ? new Date(
              updateWorkshopDto.scheduledAt.getTime() +
                updateWorkshopDto.durationMinutes * 60000,
            )
          : undefined,
    });
  }

  async remove(id: string) {
    await this.workshopRepo.delete(id);
  }
}
