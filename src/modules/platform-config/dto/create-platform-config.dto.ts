import { Type } from 'class-transformer';
import { IsNumber, IsString, Min } from 'class-validator';

export class CreatePlatformConfigDto {
  @IsString()
  key: string;

  @IsNumber()
  @Min(0, { message: 'Value must be a positive number!' })
  @Type(() => Number)
  value: number;
}
