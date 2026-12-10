import { Type } from 'class-transformer';
import { IsNumber, Min } from 'class-validator';

export class UpdatePlatformConfigDto {
  @IsNumber()
  @Min(0, { message: 'Value must be a positive number!' })
  @Type(() => Number)
  value: number;
}
