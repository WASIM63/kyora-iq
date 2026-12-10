import { Type } from 'class-transformer';
import {
  IsDate,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUrl,
  Min,
  MinDate,
} from 'class-validator';

export class CreateWorkshopDto {
  @IsString()
  @IsNotEmpty()
  topic: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  @MinDate(new Date(), { message: 'Scheduled date must be in the future' })
  scheduledAt: Date;

  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Duration must be at least 1 minute' })
  @IsNotEmpty()
  durationMinutes: number;

  @IsString()
  @IsUrl()
  meetingLink: string;
}
