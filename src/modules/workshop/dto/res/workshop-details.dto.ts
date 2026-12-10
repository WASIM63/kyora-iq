import { Expose } from 'class-transformer';

export class WorkshopDetailsDto {
  @Expose()
  id: string;

  @Expose()
  topic: string;

  @Expose()
  description: string;

  @Expose()
  scheduledAt: Date;

  @Expose()
  durationMinutes: number;

  @Expose()
  status: string;
}
