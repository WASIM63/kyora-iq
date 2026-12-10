import { Expose, Transform } from 'class-transformer';

export class ReviewListDto {
  @Expose()
  id: string;

  @Expose()
  ratings: number;

  @Expose()
  review: string;

  @Expose()
  createdAt: Date;

  @Expose()
  @Transform(({ obj }) => obj.booking.user.id)
  userId: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.user.name)
  userName: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.user.profilePicture)
  userProfileImage: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.consultant.id)
  consultantId: string;

  @Expose()
  @Transform(({ obj }) => obj.booking.id)
  bookingId: string;
}
