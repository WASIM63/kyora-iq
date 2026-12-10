import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { SubscriptionStatus } from '../../../common/enums';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @Column({ unique: true, nullable: false })
  // stripeSubscriptionId: string;

  // @Column({ unique: true, nullable: false })
  // stripeCustomerId: string;

  @Column({ default: SubscriptionStatus.ACTIVE })
  status: SubscriptionStatus;

  @Column()
  currentPeriodStart: Date;

  @Column()
  currentPeriodEnd: Date;

  @Column({ nullable: true })
  cancelledAt: Date;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  /********************* Relationships ************************ */

  @ManyToOne(() => User, (user) => user.subscription, { onDelete: 'CASCADE' })
  user: User;
}
