import { IsEnum, IsString } from 'class-validator';
import { DeviceTypes } from '../../../../common/enums';

export class FirebaseLoginDto {
  @IsString()
  firebaseToken: string;

  @IsString()
  @IsEnum(DeviceTypes, {
    message: `deviceType must be one of the following values: ${Object.values(
      DeviceTypes,
    ).join(', ')}`,
  })
  deviceType?: DeviceTypes;
}
