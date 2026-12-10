import {
  IsArray,
  ArrayNotEmpty,
  IsString,
  IsNumber,
  Matches,
  IsOptional,
  ValidateIf,
  Min,
} from 'class-validator';
import { UserRole } from '../../../../common/enums';
import { Type } from 'class-transformer';

export class ProfileSetupDto {
  @IsString({ message: 'Role must be a client or consultant' })
  role: UserRole;

  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'Name can only contain letters and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  profilePicture?: string;

  @IsString()
  @ValidateIf((o) => o.role === 'consultant')
  bio: string;

  @IsNumber(undefined, { message: 'Years of experience must be a number' })
  @ValidateIf((o) => o.role === 'consultant')
  @Type(() => Number)
  @Min(0, { message: 'Years of experience must be a positive number' })
  yearsOfExperience: number;

  @IsArray()
  @ArrayNotEmpty({ message: 'Services should not be empty' })
  @ValidateIf((o) => o.role === 'consultant')
  @IsString({ each: true })
  services: string[];

  @IsArray()
  @ArrayNotEmpty({ message: 'Service categories should not be empty' })
  @ValidateIf((o) => o.role === 'consultant')
  @IsString({ each: true })
  categories: string[];
}
