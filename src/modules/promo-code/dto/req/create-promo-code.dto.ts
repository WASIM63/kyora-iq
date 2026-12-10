import { Type } from 'class-transformer';
import {
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinDate,
} from 'class-validator';

export class CreatePromoCodeDto {
  @IsString()
  code: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  discountPercentage: number;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  @MinDate(new Date(), {
    message: 'Expiration date cannot be in the past',
  })
  expiresAt: Date;
}
