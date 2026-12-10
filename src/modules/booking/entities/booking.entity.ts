import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Consultant } from '../../user/entities/consultant.entity';
import { BookingStatus } from '../../../common/enums';
import { PromoCode } from '../../promo-code/entities/promo-code.entity';
import { Category } from '../../category/entities/category.entity';
import { Payment } from '../../payment/entities/payment.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  bookingId: string;

  @Column({ default: BookingStatus.PENDING })
  status: BookingStatus;

  @Column()
  hoursBooked: number;

  @Column()
  rateAtBooking: number; //snapshot

  @Column({ nullable: true })
  clientPlatformFeePercentage: number;

  @Column({ nullable: true })
  consultantPlatformFeePercentage: number;

  @Column({ nullable: true })
  taxPercentage: number;

  @Column({ nullable: true })
  totalAmount: number;

  @Column({ default: 0 })
  discountAmount: number; // snapshot

  @Column({ nullable: true })
  finalAmount: number;

  @Column({ type: 'timestamp', precision: 0, nullable: true, default: null })
  startTime: Date;

  @Column({ type: 'timestamp', precision: 0, nullable: true, default: null })
  completedAt: Date;

  @Column({ type: 'timestamp', precision: 0, nullable: true, default: null })
  cancelledAt: Date;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', precision: 0 })
  deletedAt: Date;

  /****************** Relationships************************/

  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Consultant)
  consultant: Consultant;

  @ManyToOne(() => Category)
  category: Category;

  @OneToOne(() => Payment, (payment) => payment.booking, { nullable: true })
  @JoinColumn()
  payment: Payment;

  @ManyToOne(() => PromoCode, { nullable: true })
  promoCode: PromoCode;
}
