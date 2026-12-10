import { IsString, IsUUID, ValidateIf } from 'class-validator';

export class CreateDisputeDto {
  @IsUUID()
  @ValidateIf((o) => !o.bookingId)
  bookingUId: string;

  @IsString()
  @ValidateIf((o) => !o.bookingUId)
  bookingId: string;

  @IsString()
  description: string;
}
