import { IsEmail, IsNotEmpty, Length } from 'class-validator';
export class LoginDto {
  @IsEmail({}, { message: 'Email must be an email!' })
  @IsNotEmpty({ message: 'Email is required!' })
  email: string;

  @Length(8, 128, {
    message: 'Password must be longer than or equal to 8 characters',
  })
  @IsNotEmpty({ message: 'Password is required!' })
  password: string;
}
