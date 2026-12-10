import { Expose } from 'class-transformer';
import { NotificationType } from '../../../../common/enums';

export class NotificationDetailsDto {
  @Expose()
  id: string;

  @Expose()
  type: NotificationType;

  @Expose()
  image_url: string;

  @Expose()
  message: string;

  @Expose()
  isRead: boolean;

  @Expose()
  metadata: Record<string, unknown>;

  @Expose()
  createdAt: Date;
}
