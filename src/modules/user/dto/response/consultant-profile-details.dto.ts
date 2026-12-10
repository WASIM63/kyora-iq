import { Expose, Transform, Type } from 'class-transformer';
import { ConsultantVerificationStatus } from '../../../../common/enums';
import { CategoryDetailsDto } from './category-details.dto';

export class ConsultantProfileDetailsDto {
  @Expose()
  id: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.name)
  name: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.email)
  email: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.profilePicture)
  profilePicture: string;

  @Expose()
  bio: string;

  @Expose()
  yearsOfExperience: number;

  @Expose({ groups: ['consultant-detail'] })
  rate: number;

  @Expose({ groups: ['consultant-detail'] })
  walletAmount: number;

  @Expose()
  status: ConsultantVerificationStatus;

  @Expose()
  services: string[];

  @Expose()
  @Type(() => CategoryDetailsDto)
  categories: CategoryDetailsDto[];
}
