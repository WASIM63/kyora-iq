import { IsDate, IsNumber, IsString, IsUUID, MinDate } from 'class-validator';

export class CreateAccessTokenDto {
  @IsString()
  userId: string;

  @IsUUID()
  tokenId: string;

  @IsDate()
  @MinDate(new Date())
  expiresAt: Date;
}
