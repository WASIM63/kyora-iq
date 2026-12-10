import { Expose } from 'class-transformer';
import { UserRole } from '../../../../common/enums';

export class UserDetailDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  role: UserRole;

  @Expose()
  profilePicture: string;
}
