import { Expose } from 'class-transformer';

export class PlatformConfigDetailsDto {
  @Expose()
  id: string;

  @Expose()
  key: string;

  @Expose()
  value: number;
}
