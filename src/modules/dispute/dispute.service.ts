import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Dispute } from './entities/dispute.entity';
import { Repository } from 'typeorm';
import { BookingService } from '../booking/booking.service';
import { CreateDisputeDto } from './dto/req/create-dispute.dto';
import { UpdateDisputeDto } from './dto/req/update-dispute.dto';
import { FilterOperator, paginate, PaginateQuery } from 'nestjs-paginate';
import { PlatformConfigService } from '../platform-config/platform-config.service';
import {
  BookingStatus,
  DisputeStatus,
  NotificationType,
} from '../../common/enums';
import { Booking } from '../booking/entities/booking.entity';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class DisputeService {
  constructor(
    @InjectRepository(Dispute)
    private readonly disputeRepo: Repository<Dispute>,
    private readonly bookingService: BookingService,
    private readonly platformConfigService: PlatformConfigService,
    private readonly notificationService: NotificationService,
  ) {}

  async create(
    createDisputeDto: CreateDisputeDto,
    attachmentUrls: string[],
    userId?: string,
  ) {
    const booking = await this.bookingService.findOne(
      createDisputeDto.bookingId || createDisputeDto.bookingUId,
    );
    if (
      !booking ||
      (userId && booking.user.id !== userId) ||
      booking.status !== BookingStatus.COMPLETED
    ) {
      throw new NotFoundException('Booking not found!');
    }
    const dispute = await this.disputeRepo.findOne({
      where: {
        booking: [{ id: booking.id }, { bookingId: booking.bookingId }],
      },
      relations: ['booking'],
    });
    if (dispute)
      throw new BadRequestException('Dispute raised, please track status');

    const disputeWindowDays = await this.platformConfigService
      .getPlatformConfig('dispute_window_days')
      .then((d) => Number(d?.value));

    if (
      new Date().getTime() - new Date(booking.completedAt).getTime() >
      disputeWindowDays * 24 * 60 * 60 * 1000
    ) {
      throw new BadRequestException('Dispute window has expired');
    }

    const newDispute = this.disputeRepo.create({
      booking,
      description: createDisputeDto.description,
      attachments: attachmentUrls,
    });
    return this.disputeRepo.save(newDispute);
  }

  async findAll(query: PaginateQuery, where?: any, userId?: string) {
    const reault = await paginate(query, this.disputeRepo, {
      sortableColumns: [
        'createdAt',
        'updatedAt',
        'status',
        'booking.user.name',
        'booking.user.email',
        'description',
        'booking.bookingId',
        'booking.category.name',
      ],
      searchableColumns: [
        'status',
        'booking.user.name',
        'booking.user.email',
        'description',
        'booking.bookingId',
        'booking.category.name',
      ],
      filterableColumns: {
        status: true,
        'booking.category.name': true,
      },
      relations: ['booking', 'booking.category', 'booking.user'],
      where: userId ? { booking: { user: { id: userId } } } : undefined,
      defaultSortBy: [['createdAt', 'DESC']],
      defaultLimit: 10,
      maxLimit: 100,
    });
    return reault;
  }

  async findOne(id: string, userId?: string) {
    const where = userId ? { id, booking: { user: { id: userId } } } : { id };
    return this.disputeRepo.findOne({
      where,
      relations: [
        'booking',
        'booking.category',
        'booking.user',
        'booking.consultant',
        'booking.consultant.user',
      ],
    });
  }

  update(id: string, updateDisputeDto: UpdateDisputeDto) {
    return `This action updates a #${id} dispute`;
  }

  remove(id: string, userId?: string) {
    const dispute = this.findOne(id, userId);
    if (!dispute) {
      throw new NotFoundException('Dispute not found!');
    }
    const where = userId ? { id, booking: { user: { id: userId } } } : { id };
    return this.disputeRepo.softRemove(where);
  }

  async disputeAction(
    id: string,
    action: 'approve' | 'reject',
    resolutionNote: string,
  ) {
    return await this.disputeRepo.manager.transaction(async (manager) => {
      const dispute = await this.findOne(id);
      if (!dispute) {
        throw new NotFoundException('Dispute not found!');
      }
      if (dispute.status !== DisputeStatus.OPEN) {
        throw new BadRequestException('Dispute already resolved');
      }
      if (action === 'approve') {
        dispute.status = DisputeStatus.APPROVED;
        dispute.resolutionNote = resolutionNote;
        dispute.resolvedAt = new Date();
        await manager.update(Booking, dispute.booking.id, {
          status: BookingStatus.CANCELLED,
        });
        // notification to client
        await this.notificationService.create(
          {
            type: NotificationType.DISPUTE_APPROVED,
            message: `Your dispute for booking ${dispute.booking.bookingId} has been approved.`,
            metadata: {
              disputeId: dispute.id,
              bookingId: dispute.booking.bookingId,
            },
          },
          dispute.booking.user.id,
        );
        // notification to consultant
        await this.notificationService.create(
          {
            type: NotificationType.BOOKING,
            message: `Your booking ${dispute.booking.bookingId} has been cancelled due to dispute resolution.`,
            metadata: {
              disputeId: dispute.id,
              bookingId: dispute.booking.bookingId,
            },
          },
          dispute.booking.consultant.user.id,
        );
      } else if (action === 'reject') {
        dispute.status = DisputeStatus.REJECTED;
        dispute.resolutionNote = resolutionNote;
        dispute.resolvedAt = new Date();
        // notification to client
        await this.notificationService.create(
          {
            type: NotificationType.DISPUTE_REJECTED,
            message: `Your dispute for booking ${dispute.booking.bookingId} has been rejected.`,
            metadata: {
              disputeId: dispute.id,
              bookingId: dispute.booking.bookingId,
            },
          },
          dispute.booking.user.id,
        );
      }
      await manager.save(dispute);
    });
  }
}
