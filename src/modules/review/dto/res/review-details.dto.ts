import { Expose, Transform } from 'class-transformer';

export class ReviewDetailsDto {
  @Expose()
  id: string;

  @Expose()
  ratings: number;

  @Expose()
  review: string;

  @Expose()
  createdAt: Date;

  @Expose()
  @Transform(({ obj }) => obj.booking.consultant.id)
  consultantId: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.id)
  bookingId: string;
}
