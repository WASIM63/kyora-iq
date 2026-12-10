import { IsNumber, IsOptional, IsString, IsUUID, Min } from "class-validator";

export class CreateBookingDto {
    @IsUUID()
    consultantId: string;

    @IsUUID()
    categoryId: string;

    @IsNumber()
    @Min(1, { message: 'Hours booked must be greater than 0' })
    hoursBooked: number;

    @IsString()
    @IsOptional()
    promoCode?: string;
}
