import { Expose } from 'class-transformer';

export class ClientProfileDetailsDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  profilePicture: string;
}
