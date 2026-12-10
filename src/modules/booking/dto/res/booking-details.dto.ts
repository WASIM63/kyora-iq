import { Expose, Transform, Type } from 'class-transformer';
import { PromoCodeDetailsDto } from '../../../promo-code/dto/res/promo-code-details.dot';

class ConsultantDto {
  @Expose()
  id: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.name)
  name: string;

  @Expose()
  @Transform(({ obj }) => obj.user?.profilePicture)
  profilePicture: string;
}

export class BookingDetailsDto {
  @Expose()
  id: string;

  @Expose()
  bookingId: string;

  @Expose()
  @Type(() => ConsultantDto)
  consultant: ConsultantDto;

  @Expose()
  @Transform(({ obj }) => obj.category?.name)
  categoryName: string;

  @Expose()
  hoursBooked: number;

  @Expose()
  rateAtBooking: number;

  @Expose()
  clientPlatformFeePercentage: number;

  @Expose()
  taxPercentage: number;

  @Expose()
  totalAmount: number;

  @Expose()
  status: string;

  @Expose()
  @Type(() => PromoCodeDetailsDto)
  promoCode: PromoCodeDetailsDto;

  @Expose()
  discountAmount: number;

  @Expose()
  finalAmount: number;

  @Expose()
  createdAt: Date;

  @Expose()
  completedAt: Date;

  @Expose()
  cancelledAt: Date;
}
