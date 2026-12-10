import { Expose } from 'class-transformer';

export class UserRegisterDetailsDto {
    @Expose()
    id: string;

    @Expose()
    email: string;

    @Expose()
    accessToken: string;

}
