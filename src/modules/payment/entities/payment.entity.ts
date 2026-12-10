import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Booking } from '../../booking/entities/booking.entity';
import { PaymentFor, PaymentStatus } from '../../../common/enums';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true, unique: true })
  stripeSessionId: string;

  @Column({ nullable: true, unique: true })
  stripePaymentIntentId: string;

  // @Column({ nullable: true })
  // stripeInvoiceId: string;

  @Column({ nullable: true })
  paymentFor: PaymentFor;

  @Column({ type: 'integer', nullable: false })
  amount: number;

  @Column({ default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column({ nullable: true })
  refundAmount: number;

  @Column({ type: 'timestamp', nullable: true })
  refundedAt: Date;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  /****************** Relationships************************/

  @OneToOne(() => Booking, (booking) => booking.payment)
  booking: Booking;
}
