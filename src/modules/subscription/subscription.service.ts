import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateSubscriptionDto } from './dto/req/update-subscription.dto';
import { CreateSubscriptionDto } from './dto/req/create-subscription.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Subscription } from './entities/subscription.entity';
import { MoreThan, Repository } from 'typeorm';
import { SubscriptionStatus } from '../../common/enums';
import { UserService } from '../user/user.service';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepo: Repository<Subscription>,
    private readonly userService: UserService,
  ) {}

  async create(createSubscriptionDto: CreateSubscriptionDto, userId: string) {
    const existingSubscription = await this.subscriptionRepo.findOne({
      where: {
        user: { id: userId },
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: MoreThan(new Date()),
      },
      relations: ['user'],
    });
    if (existingSubscription) {
      throw new Error('User already has an active subscription');
    }
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const newSubscription = this.subscriptionRepo.create({
      ...createSubscriptionDto,
      user,
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(
        new Date().getTime() + 30 * 24 * 60 * 60 * 1000,
      ),
    });
    return await this.subscriptionRepo.save(newSubscription);
  }

  findAll() {
    return `This action returns all subscription`;
  }

  async getActiveSubscription(userId: string) {
    const subscription = await this.subscriptionRepo.findOne({
      where: {
        user: { id: userId },
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: MoreThan(new Date()),
      },
      relations: ['user'],
    });
    return subscription;
  }

  findOne(id: string, userId?: string) {
    const where = userId ? { id, user: { id: userId } } : { id };
    return this.subscriptionRepo.findOne({ where, relations: ['user'] });
  }

  update(id: number, updateSubscriptionDto: UpdateSubscriptionDto) {
    return `This action updates a #${id} subscription`;
  }

  async remove(userId: string) {
    const subscription = await this.subscriptionRepo.findOne({
      where: {
        user: { id: userId },
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: MoreThan(new Date()),
      },
    });
    if (!subscription) {
      throw new NotFoundException('Subscription not found!');
    }
    return this.subscriptionRepo.update(subscription.id, {
      status: SubscriptionStatus.CANCELLED,
      cancelledAt: new Date(),
    });
  }
}
