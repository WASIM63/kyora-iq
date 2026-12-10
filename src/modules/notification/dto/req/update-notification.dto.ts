import { IsUUID } from 'class-validator';

export class UpdateNotificationDto {
  @IsUUID()
  id: string;
}
