import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Booking } from '../../booking/entities/booking.entity';
import { DisputeStatus } from '../../../common/enums';

@Entity('disputes')
export class Dispute {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  subject: string;

  @Column()
  description: string;

  @Column({ type: 'simple-array', nullable: true })
  attachments: string[];

  @Column({ default: DisputeStatus.OPEN })
  status: DisputeStatus;

  @Column({ nullable: true })
  resolutionNote: string;

  @Column({ nullable: true })
  resolvedAt: Date;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  /**************************** Relations *******************************/
  @OneToOne(() => Booking)
  @JoinColumn()
  booking: Booking;
}
