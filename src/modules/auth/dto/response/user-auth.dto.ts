import { Expose } from 'class-transformer';
import { ActiveStatus, UserRole } from '../../../../common/enums';

export class UserAuthDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  accessToken: string;

  @Expose()
  role: UserRole;

  @Expose()
  profilePicture: string;

  @Expose()
  isEmailVerfied: boolean;

  @Expose()
  status: ActiveStatus;
}
