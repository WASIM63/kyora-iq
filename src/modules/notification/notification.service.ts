import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNotificationDto } from './dto/req/create-notification.dto';
import { paginate, PaginateQuery } from 'nestjs-paginate';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  async create(createNotificationDto: CreateNotificationDto, userId: string) {
    const user = await this.notificationRepo.manager.findOneOrFail(User, {
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const notification = this.notificationRepo.create({
      ...createNotificationDto,
      user,
    });
    return this.notificationRepo.save(notification);
  }

  async countNotifications(userId: string) {
    const count = await this.notificationRepo.count({
      where: { user: { id: userId }, isRead: false },
    });
    return count;
  }

  async findAll(query: PaginateQuery, where?: any) {
    const result = await paginate(query, this.notificationRepo, {
      sortableColumns: ['createdAt'],
      defaultSortBy: [['createdAt', 'DESC']],
      relations: ['user'],
      searchableColumns: ['message', 'metadata'],
      filterableColumns: { type: true, isRead: true },
      where,
      defaultLimit: 10,
      maxLimit: 100,
    });
    return result;
  }

  findOne(id: string) {
    return `This action returns a #${id} notification`;
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.notificationRepo.findOne({
      where: { id, user: { id: userId } },
    });
    if (!notification) {
      throw new Error('Notification not found');
    }
    notification.isRead = true;
    return this.notificationRepo.save(notification);
  }
}
