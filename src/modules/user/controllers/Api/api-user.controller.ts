import {
  Controller,
  Get,
  Delete,
  Param,
  Body,
  NotFoundException,
  UseGuards,
  Patch,
  UseInterceptors,
  UploadedFile,
  Post,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { UpdateClientDto } from '../../dto/request/update-client.dto';
import { UserService } from '../../user.service';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { User } from '../../entities/user.entity';
import { ConsultantDetailsDto } from '../../dto/response/consultant-details.dto';
import { ClientProfileDetailsDto } from '../../dto/response/client-profile-details.dto';
import {
  ConsultantVerificationStatus,
  UserRole,
} from '../../../../common/enums';
import { Consultant } from '../../entities/consultant.entity';
import { ConsultantListDto } from '../../dto/response/consultant-list.dto';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { ConsultantProfileDetailsDto } from '../../dto/response/consultant-profile-details.dto';
import { UpdateConsultantDto } from '../../dto/request/update-consultant.dto';
import { ProfileSetupDto } from '../../dto/request/profile-setup.dt';
import { BookingService } from '../../../booking/booking.service';
import { ReviewService } from '../../../review/review.service';
import { fileUploadInterceptor } from '../../../../common/interceptors/file-upload.intercepter';

@Controller('/api/users')
@UseGuards(JwtAuthGuard)
export class ApiUserController {
  constructor(
    private userService: UserService,
    private readonly bookingService: BookingService,
    private readonly reviewService: ReviewService,
  ) {}

  // Get the list of consultants with pagination
  @Get('consultants')
  @UseGuards(ClientGuard)
  @Serialize()
  async getConsultantList(@Paginate() query: PaginateQuery) {
    const result = await this.userService.findConsultants(query);
    return {
      message: 'Consultants fetched successfully',
      payload: {
        ...result,
        data: await Promise.all(
          result.data.map(async (consultant) => {
            const totalBookings =
              await this.bookingService.countBookingsByConsultant(
                consultant.id,
              );
            const avgRatings = await this.reviewService.getAverageRatings(
              consultant.id,
            );
            return plainToInstance(
              ConsultantListDto,
              { ...consultant, totalBookings, avgRatings },
              {
                excludeExtraneousValues: true,
              },
            );
          }),
        ),
      },
    };
  }

  // get consultant profile by id
  @Get('consultants/:consultantId')
  @UseGuards(ClientGuard)
  @Serialize(ConsultantDetailsDto)
  async getConsultantById(@Param('consultantId') consultantId: string) {
    const consultant = await this.userService.findConsultant(consultantId);
    if (
      !consultant ||
      consultant.status !== ConsultantVerificationStatus.APPROVED
    )
      throw new NotFoundException('Consultant not found!');
    return {
      message: 'Consultant Details Fetched Successfully',
      payload: consultant,
    };
  }

  // get profile details of current user(cleint or consultant)
  @Get('profile')
  @Serialize()
  getClientProfile(@CurrentUser() user: User) {
    if (user.role === UserRole.CLIENT) {
      return plainToInstance(ClientProfileDetailsDto, user, {
        excludeExtraneousValues: true,
      });
    }
    if (user.role === UserRole.CONSULTANT) {
      const consultant = this.userService.findConsultantByUserId(user.id);
      return plainToInstance(ConsultantProfileDetailsDto, consultant, {
        excludeExtraneousValues: true,
      });
    }
    throw new ForbiddenException('Access denied');
  }

  @Post('profile-setup')
  @Serialize()
  @UseInterceptors(
    fileUploadInterceptor({
      fieldName: 'profilePicture',
      destination: 'profilePictures',
    }),
  )
  async setUpProfile(
    @UploadedFile() profilePicture: Express.Multer.File,
    @Body() setupProfileDto: ProfileSetupDto,
    @CurrentUser() user: User,
  ) {
    if (!profilePicture) {
      throw new BadRequestException('profilePicture is required!');
    }
    if (user.role) throw new BadRequestException('Already profile setup!');
    let updatingFields: Partial<User | Consultant> = {
      ...setupProfileDto,
      profilePicture: profilePicture?.filename,
    };

    if (setupProfileDto.role === UserRole.CONSULTANT) {
      const updatedProfile = await this.userService.updateConsultant(
        user.id,
        updatingFields,
      );
      return {
        message: 'Profile set up successfully.',
        payload: plainToInstance(ConsultantProfileDetailsDto, updatedProfile, {
          excludeExtraneousValues: true,
        }),
      };
    }
    if (setupProfileDto.role === UserRole.CLIENT) {
      const updatedProfile = await this.userService.updateClient(
        user.id,
        updatingFields,
      );
      return {
        message: 'Profile set up successfully.',
        payload: plainToInstance(ClientProfileDetailsDto, updatedProfile, {
          excludeExtraneousValues: true,
        }),
      };
    }
  }

  // update profile
  @Patch('profile')
  @Serialize()
  @UseInterceptors(
    fileUploadInterceptor({
      fieldName: 'profilePicture',
      destination: 'profilePictures',
    }),
  )
  async updateProfile(
    @UploadedFile() profilePicture: Express.Multer.File,
    @Body() updateProfileDto: UpdateClientDto | UpdateConsultantDto,
    @CurrentUser() user: User,
  ) {
    let updatingFields: Partial<User | Consultant> = {
      ...updateProfileDto,
      profilePicture: profilePicture?.filename,
    };
    if (user.role === UserRole.CONSULTANT) {
      const updatedProfile = await this.userService.updateConsultant(
        user.id,
        updatingFields,
      );
      return {
        message: 'Profile updated successfully.',
        payload: plainToInstance(ConsultantDetailsDto, updatedProfile, {
          excludeExtraneousValues: true,
        }),
      };
    }
    if (user.role === UserRole.CLIENT) {
      const updatedProfile = await this.userService.updateClient(
        user.id,
        updatingFields,
      );
      return {
        message: 'Profile updated successfully.',
        payload: plainToInstance(ClientProfileDetailsDto, updatedProfile, {
          excludeExtraneousValues: true,
        }),
      };
    }
  }

  // delete user account
  @Delete()
  @Serialize()
  deleteUser(@CurrentUser() user: User) {
    this.userService.remove(user?.id);
    return { message: 'Account deleted succesfully!', payload: null };
  }
}
