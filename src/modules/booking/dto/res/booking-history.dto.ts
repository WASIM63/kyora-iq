import { Expose, Transform, Type } from 'class-transformer';
import { UserRole } from '../../../../common/enums';

export class BookingHistoryDto {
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

  @Expose({ groups: [UserRole.CLIENT] })
  @Transform(({ obj }) => obj.payment?.amount)
  amount: number;

  @Expose({ groups: [UserRole.CONSULTANT] })
  @Transform(({ obj }) =>
    obj.totalAmount
      ? obj.totalAmount -
        obj.totalAmount * obj.consultantPlatformFeePercentage * 0.01
      : undefined,
  )
  grandTotal: number;

  @Expose()
  status: string;
}
