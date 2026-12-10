import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateReviewDto {
  @IsUUID()
  @ValidateIf((o) => !o.bookingId)
  bookingUId: string;

  @IsString()
  @ValidateIf((o) => !o.bookingUId)
  bookingId: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1, { message: 'Ratings must be greater than or equal to 1!' })
  @Max(5, { message: 'Ratings must be less than or equal to 5!' })
  ratings: number;

  @IsString()
  @IsOptional()
  review?: string;
}
