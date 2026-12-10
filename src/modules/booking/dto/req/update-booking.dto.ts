import { IsNumber, IsOptional, IsString, Min } from "class-validator";


export class UpdateBookingDto {
    @IsNumber()
    @IsOptional()
    @Min(1, { message: 'Hours booked must be greater than 0' })
    hoursBooked?: number;

    @IsString()
    @IsOptional()
    promoCode?: string;
}
