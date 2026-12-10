import { Expose } from 'class-transformer';
import { WorkshopDetailsDto } from './workshop-details.dto';

export class AdminWorkshopDetailsDto extends WorkshopDetailsDto {
  @Expose()
  meetingLink: string;
}
