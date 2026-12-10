import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PromoCodeType } from '../../../common/enums';
import { User } from '../../user/entities/user.entity';

@Entity('promo_codes')
export class PromoCode {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  discountPercentage: number;

  @Column({ default: 1 })
  maxUse: number;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: PromoCodeType.GENERAL })
  type: PromoCodeType;

  @Column({ nullable: true })
  userId: string | null;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  /*******************Relationships*******************************/
  @OneToOne(() => User, { nullable: true })
  @JoinColumn()
  user: User;
}
