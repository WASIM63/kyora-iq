import { IsNumber, Min } from 'class-validator';

export class UpdateRateDto {
  @Min(0, { message: 'Rate must be a positive number' })
  @IsNumber(undefined, { message: 'Rate must be a number' })
  rate: number;
}
