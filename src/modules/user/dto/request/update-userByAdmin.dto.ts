import { IsEmail, IsEnum, IsOptional } from 'class-validator';
import { UpdateClientDto } from './update-client.dto';
import { UserRole } from '../../../../common/enums';

export class UpdateUserByAdminDto extends UpdateClientDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
