import { Injectable } from '@nestjs/common';
import { User } from '../user/entities/user.entity';
import { AppDataSource } from '../../database/data-source';
import { Consultant } from '../user/entities/consultant.entity';
import {
  BookingStatus,
  ConsultantVerificationStatus,
  DisputeStatus,
} from '../../common/enums';
import { Booking } from '../booking/entities/booking.entity';
import { Dispute } from '../dispute/entities/dispute.entity';
import { Workshop } from '../workshop/entities/workshop.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService {
  constructor(private readonly appDataSource: DataSource) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getDashboardData() {
    const pendingVerificationCount = await this.appDataSource.manager
      .getRepository(Consultant)
      .createQueryBuilder('consultants')
      .where('consultants.status = :status', {
        status: ConsultantVerificationStatus.PENDING,
      })
      .getCount();

    const bookingCount = await this.appDataSource.manager
      .getRepository(Booking)
      .createQueryBuilder('bookings')
      .where('bookings.status IN (:...status)', {
        status: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
      })
      .getCount();

    const pendingPayouts = await this.appDataSource.manager
      .getRepository(Consultant)
      .createQueryBuilder('consultants')
      .where('consultants.walletAmount > :amount', {
        amount: 0,
      })
      .getCount();

    const openDisputes = await this.appDataSource.manager
      .getRepository(Dispute)
      .createQueryBuilder('disputes')
      .where('disputes.status = :status', {
        status: DisputeStatus.OPEN,
      })
      .getCount();

    const upcomingWorkShops = await this.appDataSource.manager
      .getRepository(Workshop)
      .createQueryBuilder('workshops')
      .where('workshops.scheduledAt > :date', {
        date: new Date(),
      })
      .getCount();

    const totalClients = await this.appDataSource.manager
      .getRepository(User)
      .createQueryBuilder('users')
      .where('users.role = :role', {
        role: 'client',
      })
      .getCount();

    const totalConsultants = await this.appDataSource.manager
      .getRepository(Consultant)
      .createQueryBuilder('consultants')
      .where('consultants.status = :status', {
        status: ConsultantVerificationStatus.APPROVED,
      })
      .getCount();

    const platformEarnings = await this.appDataSource.manager
      .getRepository(Booking)
      .createQueryBuilder('bookings')
      .select(
        `SUM(("bookings"."totalAmount" - "bookings"."discountAmount") * ("bookings"."clientPlatformFeePercentage" / 100.0))`,
        'platformEarnings',
      )
      .where('bookings.status IN (:...status)', {
        status: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
      })
      .getRawOne();

    return {
      pendingVerifications: pendingVerificationCount,
      bookingCount,
      openDisputes,
      upcomingWorkShops,
      totalClients,
      totalConsultants,
      platformEarnings: Number(platformEarnings.platformEarnings).toFixed(2),
      pendingPayouts,
    };
  }
}
