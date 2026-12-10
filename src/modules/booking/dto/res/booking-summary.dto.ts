import { Expose, Transform, Type } from 'class-transformer';
import { PromoCodeDetailsDto } from '../../../promo-code/dto/res/promo-code-details.dot';
import { UserRole } from '../../../../common/enums';

export class BookingSummaryDto {
  @Expose()
  id: number;

  @Expose()
  bookingId: string;

  @Expose({ groups: [UserRole.CLIENT] })
  @Transform(({ obj }) => ({
    id: obj.consultant?.id,
    name: obj.consultant?.user?.name,
    profilePicture: obj.consultant?.user?.profilePicture,
  }))
  consultant: {
    id: string;
    name: string;
    profilePicture: string;
  };

  @Expose({ groups: [UserRole.CONSULTANT] })
  @Transform(({ obj }) => ({
    id: obj.user?.id,
    name: obj.user?.name,
    profilePicture: obj.user?.profilePicture,
  }))
  user: {
    id: string;
    name: string;
    profilePicture: string;
  };

  @Expose()
  hoursBooked: number;

  @Expose()
  @Transform(({ obj }) => ({
    id: obj.category?.id,
    name: obj.category?.name,
  }))
  category: {
    id: string;
    name: string;
  };

  @Expose()
  @Transform(({ obj }) => obj.payment?.amount)
  amount: number;

  @Expose()
  status: string;
  @Expose()
  createdAt: Date;

  @Expose()
  completedAt: Date;

  @Expose()
  startTime: Date;

  @Expose()
  cancelledAt: Date;

  @Expose()
  ratings: number;

  @Expose()
  review: string;

  @Expose()
  @Transform(({ obj }) => obj.rateAtBooking)
  hourlyRate: number;

  @Expose()
  @Transform(({ obj }) => obj.totalAmount)
  total: number;

  @Expose({ groups: [UserRole.CLIENT] })
  @Transform(({ obj }) => obj.clientPlatformFeePercentage)
  platformFeePercentage: number;

  @Expose({ groups: [UserRole.CONSULTANT] })
  @Transform(({ obj }) => obj.consultantPlatformFeePercentage)
  consultantPlatformFeePercentage: number;

  @Expose({ groups: [UserRole.CLIENT] })
  taxPercentage: number;

  @Expose({ groups: [UserRole.CLIENT] })
  @Type(() => PromoCodeDetailsDto)
  promoCode: PromoCodeDetailsDto;

  @Expose({ groups: [UserRole.CLIENT] })
  discountAmount: number;

  @Expose({ groups: [UserRole.CLIENT] })
  @Transform(({ obj }) => obj.finalAmount)
  grandTotal: number;

  @Expose({ groups: [UserRole.CONSULTANT] })
  @Transform(({ obj }) =>
    obj.totalAmount
      ? obj.totalAmount -
        obj.totalAmount * obj.consultantPlatformFeePercentage * 0.01
      : undefined,
  )
  finalAmount: number;
}
