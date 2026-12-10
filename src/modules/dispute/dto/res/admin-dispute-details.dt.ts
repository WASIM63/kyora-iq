import { Expose, Transform, Type } from 'class-transformer';
import { DisputeDetailsDto } from './dispute-details.dto';

class AdminBookingUserDto {
  @Expose() id: string;
  @Expose() name: string;
  @Expose() email: string;
}

class AdminBookingConsultantUserDto {
  @Expose() name: string;
}

class AdminBookingConsultantDto {
  @Expose() id: string;

  @Expose()
  @Type(() => AdminBookingConsultantUserDto)
  user: AdminBookingConsultantUserDto;
}

class AdminBookingDto {
  @Expose() bookingId: string;
  @Expose() totalAmount: number;
  @Expose() discountAmount: number;
  @Expose() clientPlatformFeePercentage: number;
  @Expose() taxPercentage: number;
  @Expose() finalAmount: number;
  @Expose() createdAt: Date;

  @Expose()
  @Type(() => AdminBookingUserDto)
  user: AdminBookingUserDto;

  @Expose()
  @Type(() => AdminBookingConsultantDto)
  consultant: AdminBookingConsultantDto;

  @Expose()
  @Transform(({ obj }) => {
    const base = obj.totalAmount - obj.discountAmount;
    return +(base * (Number(obj.clientPlatformFeePercentage) / 100)).toFixed(2);
  })
  platformFee: number;

  @Expose()
  @Transform(({ obj }) => {
    const base = obj.totalAmount - obj.discountAmount;
    const platformFee = base * (Number(obj.clientPlatformFeePercentage) / 100);
    return +((base + platformFee) * (Number(obj.taxPercentage) / 100)).toFixed(
      2,
    );
  })
  taxAmount: number;
}

export class AdminDisputeDetailsDto extends DisputeDetailsDto {
  @Expose()
  @Type(() => AdminBookingDto)
  booking: AdminBookingDto;

  @Expose()
  subject: string;
}
