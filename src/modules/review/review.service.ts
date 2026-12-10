import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateReviewDto } from './dto/req/create-review.dto';
import { UpdateReviewDto } from './dto/req/update-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { User } from '../user/entities/user.entity';
import { BookingStatus } from '../../common/enums';
import { BookingService } from '../booking/booking.service';
import { FilterOperator, paginate, PaginateQuery } from 'nestjs-paginate';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review) private readonly reviewRepo: Repository<Review>,
    private readonly bookingService: BookingService,
  ) {}

  async create(createReviewDto: CreateReviewDto, user: User) {
    const booking = await this.bookingService.findOne(
      createReviewDto.bookingUId || createReviewDto.bookingId,
    );
    if (!booking) {
      throw new NotFoundException(
        'No booking found for the provided bookingUId.',
      );
    }
    if (booking.status !== BookingStatus.COMPLETED) {
      throw new BadRequestException(
        'You can only create a review for completed bookings.',
      );
    }

    if (user.id !== booking.user.id) {
      throw new UnauthorizedException(
        'You are not authorized to create a review for this booking.',
      );
    }

    const existingReview = await this.reviewRepo.findOne({
      where: { booking: { id: createReviewDto.bookingUId } },
      relations: ['booking'],
    });
    if (existingReview) {
      throw new ForbiddenException('A review for this booking already exists.');
    }

    const review = this.reviewRepo.create({
      ratings: createReviewDto.ratings,
      review: createReviewDto.review,
      booking: booking,
    });
    const saved = await this.reviewRepo.save(review);

    return this.reviewRepo.findOne({
      where: { id: saved.id },
      relations: [
        'booking',
        'booking.user',
        'booking.consultant',
        'booking.consultant.user',
      ],
    });
  }

  async findAllReviewsOfConsultant(
    query: PaginateQuery,
    consultantId: string,
    where?: any,
  ) {
    const result = await paginate(query, this.reviewRepo, {
      sortableColumns: ['createdAt', 'ratings', 'booking.category'],
      searchableColumns: [],
      filterableColumns: {
        ['category.name']: [FilterOperator.EQ, FilterOperator.IN],
      },
      defaultSortBy: [['createdAt', 'DESC']],
      relations: [
        'booking',
        'booking.user',
        'booking.consultant',
        'booking.category',
      ],
      where: { booking: { consultant: { id: consultantId } } },
      defaultLimit: 10,
      maxLimit: 100,
    });

    return result;
  }

  findOne(bookingId: string, userId?: string) {
    return this.reviewRepo.findOne({
      where: [
        { booking: { id: bookingId, user: { id: userId } } },
        { booking: { bookingId, user: { id: userId } } },
      ],
      relations: [
        'booking',
        'booking.user',
        'booking.consultant',
        'booking.category',
      ],
    });
  }

  async getAverageRatings(consultantId: string): Promise<number> {
    const reviews = await this.reviewRepo.find({
      where: { booking: { consultant: { id: consultantId } } },
    });
    if (reviews.length === 0) return 0;
    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return totalRatings / reviews.length;
  }

  update(id: number, updateReviewDto: UpdateReviewDto) {
    return `This action updates a #${id} review`;
  }

  // delete own review
  remove(id: string, userId?: string) {
    return this.reviewRepo.softRemove({
      id,
      booking: { user: { id: userId } },
    });
  }
}
