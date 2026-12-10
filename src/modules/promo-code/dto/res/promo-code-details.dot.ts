import { Expose, Transform } from 'class-transformer';

export class PromoCodeDetailsDto {
  @Expose()
  id: string;

  @Expose()
  code: string;

  @Expose()
  discountPercentage: number;

  @Expose()
  expiresAt: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  maxUse: number;

  @Expose()
  @Transform(({ obj }) =>
    obj.user ? { id: obj.user.id, name: obj.user.name } : null,
  )
  user: {
    id: string;
    name: string;
  };

  @Expose()
  type: string;
}
