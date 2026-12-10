import { Expose, Transform } from 'class-transformer';

export class ConsultantListDto {
  @Expose()
  id: string;

  @Expose()
  @Transform(({ obj }) => obj?.user?.name)
  name: string;

  @Expose()
  @Transform(({ obj }) => obj?.user?.profilePicture)
  profilePicture: string;

  @Expose()
  yearsOfExperience: number;

  @Expose()
  avgRatings: number;

  @Expose()
  totalBookings: number;
}
