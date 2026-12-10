import { Expose, Transform } from 'class-transformer';

export class BookingInvoiceDto {
  @Expose()
  bookingId: string;

  @Expose()
  @Transform(({ obj }) => ({
    name: obj.user?.name,
    id: obj.user?.id,
  }))
  user: {
    id: string;
    name: string;
  };

  @Expose()
  @Transform(({ obj }) => ({
    user: {
      name: obj.consultant?.user?.name,
    },
    id: obj.consultant?.id,
  }))
  consultant: {
    id: string;
    user: {
      name: string;
    };
  };

  @Expose()
  @Transform(({ obj }) => ({
    name: obj.category?.name,
    id: obj.category?.id,
  }))
  category: {
    id: string;
    name: string;
  };
  @Expose()
  status: string;

  @Expose()
  @Transform(({ obj }) => ({ createdAt: obj?.payment?.createdAt }))
  payment: {
    createdAt: Date;
  };

  @Expose()
  hoursBooked: number;

  @Expose()
  rateAtBooking: number;

  @Expose()
  @Transform(({ obj }) =>
    obj.clientPlatformFeePercentage
      ? Number(obj.clientPlatformFeePercentage)
      : 0,
  )
  clientPlatformFeePercentage: string;

  @Expose()
  @Transform(({ obj }) => {
    return obj.taxPercentage ? Number(obj.taxPercentage) : 0;
  })
  taxPercentage: number;

  @Expose()
  totalAmount: number;

  @Expose()
  @Transform(({ obj }) =>
    obj.clientPlatformFeePercentage
      ? (Number(obj.clientPlatformFeePercentage) / 100) * obj.totalAmount -
        obj.discountAmount
      : 0,
  )
  platformFee: number;

  @Expose()
  @Transform(({ obj }) => {
    const taxPercentage = Number(obj.taxPercentage);
    const tax = taxPercentage
      ? (taxPercentage / 100) * obj.totalAmount +
        (obj.clientPlatformFeePercentage
          ? (Number(obj.clientPlatformFeePercentage) / 100) * obj.totalAmount -
            obj.discountAmount
          : 0) -
        obj.discountAmount
      : 0;
    return tax.toFixed(2);
  })
  taxAmount: number;

  @Expose()
  discountAmount: number;

  @Expose()
  finalAmount: number;
}
