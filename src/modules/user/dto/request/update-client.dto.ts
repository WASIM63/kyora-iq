import { IsOptional, IsString, Matches } from 'class-validator';

export class UpdateClientDto {
  @Matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, { message: 'Name must be valid!' })
  @IsOptional()
  name?: string;

  @IsOptional()
  profilePicture?: string;
}
