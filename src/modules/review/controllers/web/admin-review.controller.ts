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
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { AuthGuard } from '../../../../common/guards/auth.guard';

@Controller('admin/reviews')
@UseGuards(AuthGuard, AdminGuard)
export class AdminReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get('consultants/:id')
  async findAll(@Param('id') id: string, @Paginate() query: PaginateQuery) {
    const reviews = await this.reviewService.findAllReviewsOfConsultant(
      query,
      id,
    );

    return {
      ...reviews,
      data: reviews.data.map((review) =>
        plainToInstance(ReviewListDto, review, {
          excludeExtraneousValues: true,
        }),
      ),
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
