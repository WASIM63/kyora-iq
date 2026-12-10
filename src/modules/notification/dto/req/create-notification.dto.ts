import { IsEnum, IsJSON, IsOptional, IsString } from 'class-validator';
import { NotificationType } from '../../../../common/enums';

export class CreateNotificationDto {
  @IsEnum(NotificationType)
  @IsString()
  type: NotificationType;

  @IsString()
  message: string;

  @IsString()
  @IsOptional()
  image_url?: string;

  @IsJSON()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
