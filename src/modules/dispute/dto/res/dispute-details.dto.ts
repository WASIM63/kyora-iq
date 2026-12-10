import { Expose, Transform } from 'class-transformer';

export class DisputeDetailsDto {
  @Expose()
  id: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.id)
  bookingUId: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.bookingId)
  bookingId: string;

  @Expose()
  description: string;

  @Expose()
  attachments: string[];

  @Expose()
  status: string;

  @Expose()
  resolutionNote: string;

  @Expose()
  resolvedAt: Date;

  @Expose()
  createdAt: Date;
}
