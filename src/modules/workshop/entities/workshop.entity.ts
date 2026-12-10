import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('workshops')
export class Workshop {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  topic: string;

  @Column()
  description: string;

  @Column()
  scheduledAt: Date;

  @Column()
  endAt: Date;

  @Column()
  durationMinutes: number;

  @Column()
  meetingLink: string;

  @CreateDateColumn({ type: 'timestamp', precision: 0 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 0 })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', precision: 0 })
  deletedAt: Date;
}
