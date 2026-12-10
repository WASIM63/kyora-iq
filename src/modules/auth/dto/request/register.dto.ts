import { IsEmail, IsStrongPassword, IsNotEmpty } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Email must be an email!' })
  @IsNotEmpty({ message: 'Email is required!' })
  email: string;

  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  @IsNotEmpty({ message: 'Password is required!' })
  password: string;
}
