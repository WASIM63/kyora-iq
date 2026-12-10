import { IsStrongPassword, MaxLength } from 'class-validator';

export class ChangePasswordDto {
  @IsStrongPassword({}, { message: 'Enter valid password!' })
  @MaxLength(128, { message: 'Password is too long!' })
  currentPassword: string;

  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  @MaxLength(128, { message: 'Password is too long!' })
  newPassword: string;
}
