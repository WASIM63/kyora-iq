import { Expose } from "class-transformer";

export class CategoryDetailsDto {
    @Expose()
    id: string;

    @Expose()
    name: string;
}