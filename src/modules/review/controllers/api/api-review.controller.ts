import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ReviewService } from '../../review.service';
import { CreateReviewDto } from '../../dto/req/create-review.dto';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { ReviewDetailsDto } from '../../dto/res/review-details.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { plainToInstance } from 'class-transformer';
import { ReviewListDto } from '../../dto/res/review-list.dto';
import { NotificationService } from '../../../notification/notification.service';
import { NotificationType } from '../../../../common/enums';
import { EmailVerifyGuard } from '../../../../common/guards/email-verify.guard';

@Controller('api/reviews')
@UseGuards(JwtAuthGuard, EmailVerifyGuard)
export class ApiReviewController {
  constructor(
    private readonly reviewService: ReviewService,
    private readonly notificationService: NotificationService,
  ) {}

  @Post()
  @UseGuards(ClientGuard)
  @Serialize(ReviewDetailsDto)
  async create(
    @Body() createReviewDto: CreateReviewDto,
    @CurrentUser() user: User,
  ) {
    const review = await this.reviewService.create(createReviewDto, user);
    await this.notificationService.create(
      {
        type: NotificationType.REVIEW,
        message: `${review?.booking?.user?.name} gave you review.`,
        image_url: review?.booking?.user?.profilePicture,
        metadata: {
          id: review?.id,
          bookingUId: review?.booking?.id,
          bookingId: review?.booking?.bookingId,
          rating: review?.ratings,
        },
      },
      review?.booking?.consultant?.user?.id as string,
    );
    return review;
  }

  @Get('consultant/:id')
  @Serialize()
  async findAll(@Param('id') id: string, @Paginate() query: PaginateQuery) {
    const reviews = await this.reviewService.findAllReviewsOfConsultant(
      query,
      id,
    );
    return {
      message: 'Found reviews',
      payload: {
        ...reviews,
        data: reviews.data.map((review) =>
          plainToInstance(ReviewListDto, review, {
            excludeExtraneousValues: true,
          }),
        ),
      },
    };
  }

  @Delete(':id')
  @UseGuards(ClientGuard)
  @Serialize()
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    await this.reviewService.remove(id, user.id);
    return {
      message: 'Review deleted successfully',
    };
  }
}
