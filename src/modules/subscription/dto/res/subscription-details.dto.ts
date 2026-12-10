import { Expose } from 'class-transformer';

export class SubscriptionDetailsDto {
  @Expose()
  id: string;

  @Expose()
  status: string;

  @Expose()
  currentPeriodStart: Date;

  @Expose()
  currentPeriodEnd: Date;

  @Expose()
  cancelledAt: Date;
}
