import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { ConsultantVerificationStatus } from '../../../common/enums';
import { Category } from '../../category/entities/category.entity';

@Entity('consultants')
export class Consultant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  bio: string;

  @Column()
  yearsOfExperience: number;

  @Column({ type: 'simple-array', default: '' })
  services: string[];

  @Column({ nullable: true })
  rate: number;

  @Column({ nullable: true })
  walletAmount: number;

  @Column({ type: 'varchar', default: ConsultantVerificationStatus.PENDING })
  status: ConsultantVerificationStatus;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', precision: 0 })
  deletedAt: Date;

  /**************************** Relations *******************************/
  @OneToOne(() => User, (user) => user.consultant, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @ManyToMany(() => Category, { nullable: true })
  @JoinTable({ name: 'consultants_categories' })
  categories: Category[];
}
