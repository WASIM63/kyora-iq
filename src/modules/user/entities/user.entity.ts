import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Expose } from 'class-transformer';
import {
  ActiveStatus,
  DeviceTypes,
  Provider,
  UserRole,
} from '../../../common/enums';
import { Subscription } from '../../subscription/entities/subscription.entity';
import { Notification } from '../../notification/entities/notification.entity';
import { Consultant } from './consultant.entity';

@Entity('users')
export class User {
  /* ----------------------Structure---------------------- */

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ nullable: true })
  profilePicture: string;

  @Column({ nullable: true })
  password: string;

  @Column({ default: Provider.EMAIL })
  provider: Provider;

  @Column({ nullable: true })
  firebaseUId: string;

  @Column({ nullable: true, type: 'enum', enum: DeviceTypes })
  deviceType: DeviceTypes;

  @Column({ nullable: true })
  role: UserRole;

  @Column({ type: 'varchar', default: ActiveStatus.ACTIVE })
  status: ActiveStatus;

  @Column({ type: 'timestamp', default: null })
  lockedUntil: Date;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', precision: 0 })
  deletedAt: Date;

  @Expose()
  accessToken?: string;

  /* ----------------------Relationships---------------------- */

  @OneToMany(() => Subscription, (subscription) => subscription.user, {
    nullable: true,
  })
  subscription: Subscription[];

  @OneToMany(() => Notification, (notification) => notification.user, {
    nullable: true,
  })
  notifications: Notification[];

  @OneToOne(() => Consultant, (consultant) => consultant.user, {
    nullable: true,
  })
  consultant: Consultant;
}
