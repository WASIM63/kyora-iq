import { IsArray, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { UpdateClientDto } from './update-client.dto';
import { Type } from 'class-transformer';

export class UpdateConsultantDto extends UpdateClientDto {
  @IsString()
  @IsOptional()
  bio?: string;

  @IsNumber(undefined, { message: 'Years of experience must be a number' })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: 'Years of experience must be a positive number' })
  yearsOfExperience?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  services?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Type(() => Array)
  categories?: string[];
}
