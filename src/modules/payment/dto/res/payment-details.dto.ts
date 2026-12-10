import { Expose, Transform } from 'class-transformer';
import { PaymentFor } from '../../../../common/enums';

export class PaymentDetailsDto {
  @Expose()
  id: string;

  @Expose()
  stripeSessionId: string;

  @Expose()
  stripePaymentIntentId: string;

  @Expose()
  paymentFor: PaymentFor;

  @Expose()
  amount: number;

  @Expose()
  refundAmount: number;

  @Expose()
  @Transform(({ obj }) => obj.payment?.status)
  status: string;

  @Expose()
  paymentUrl: string;

  @Expose()
  message: string;

  @Expose()
  @Transform(({ obj }) => {
    return obj.booking
      ? {
          id: obj.booking.id,
          bookingId: obj.booking.bookingId,
          consultantId: obj.booking.consultant.id,
          categoryId: obj.booking.category.id,
        }
      : null;
  })
  booking: {
    id: string;
    bookingId: string;
    consultantId: string;
    categoryId: string;
  };
}
