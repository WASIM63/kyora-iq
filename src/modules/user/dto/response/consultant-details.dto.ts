import { Expose, Type } from "class-transformer";
import { UserDetailDto } from "./user-detail.dto";
import { CategoryDetailsDto } from "./category-details.dto";
import { ConsultantVerificationStatus } from "../../../../common/enums";

export class ConsultantDetailsDto {
    @Expose()
    id: string;

    @Expose()
    @Type(() => UserDetailDto)
    user: UserDetailDto;

    @Expose()
    bio: string;

    @Expose()
    yearsOfExperience: number;

    @Expose()
    rate: number;

    @Expose()
    services: string[];

    @Expose()
    @Type(() => CategoryDetailsDto)
    categories: CategoryDetailsDto[];

    @Expose()
    status: ConsultantVerificationStatus;
}