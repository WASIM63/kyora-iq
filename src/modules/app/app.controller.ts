import {
  Controller,
  Get,
  HttpCode,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ClientGuard } from '../../common/guards/client.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Serialize } from '../../common/interceptors/serialize.interceptor';
import { CurrentUser } from '../user/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { SubscriptionService } from '../subscription/subscription.service';
import { BookingService } from '../booking/booking.service';
import { plainToInstance } from 'class-transformer';
import { BookingHistoryDto } from '../booking/dto/res/booking-history.dto';
import { CategoryService } from '../category/category.service';
import { WorkshopService } from '../workshop/workshop.service';
import { BookingStatus, UserRole, WorkshopStatus } from '../../common/enums';
import { WorkshopDetailsDto } from '../workshop/dto/res/workshop-details.dto';
import { ConsultantGuard } from '../../common/guards/consultant.guard';
import { UserService } from '../user/user.service';
import { ReviewService } from '../review/review.service';
import { AdminGuard } from '../../common/guards/admin.guard';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly bookingService: BookingService,
    private readonly categoryService: CategoryService,
    private readonly workshopService: WorkshopService,
    private readonly userService: UserService,
    private readonly reviewService: ReviewService,
    private readonly appService: AppService,
  ) {}

  // stop the browser from trying to fetch this file and throwing a 404 error
  @Get('.well-known/appspecific/com.chrome.devtools.json')
  @HttpCode(204)
  getChromeDevtools() {}

  @Get()
  async home(@Res() response: Response) {
    return response.json({
      message: 'Welcome to the Kyora API',
      status: 'success',
    });
  }

  @Get('health-check')
  healthCheck(@Res() response: Response) {
    log.info('Health check endpoint called');
    return response.status(200).json({
      status: 'success',
      message: 'Health check successful',
    });
  }

  @Get('api/clients/home')
  @UseGuards(JwtAuthGuard, ClientGuard)
  @Serialize()
  async getHome(@CurrentUser() user: User) {
    const subscription = await this.subscriptionService.getActiveSubscription(
      user.id,
    );
    let bookingHistoty, workshops;
    if (subscription) {
      workshops = await this.workshopService.findAll({
        path: '',
        limit: 5,
        sortBy: [['scheduledAt', 'ASC']],
        filter: {
          status: `$in:${WorkshopStatus.LIVE},${WorkshopStatus.UPCOMING}`,
        },
      });
    } else {
      bookingHistoty = await this.bookingService.findAll(
        {
          path: '',
          limit: 5,
          sortBy: [['createdAt', 'DESC']],
        },
        { user: { id: user.id } },
      );
    }
    const getCategories = await this.categoryService.findAll(5);

    return {
      payload: {
        user: {
          name: user.name,
          profilePicture: user.profilePicture,
          isSubscribed: subscription ? true : false,
        },
        bookingHistoty: bookingHistoty?.data.map((d) =>
          plainToInstance(BookingHistoryDto, d, {
            excludeExtraneousValues: true,
            groups: [UserRole.CLIENT],
          }),
        ),
        services: getCategories,
        workshops: workshops?.data.map((d) =>
          plainToInstance(WorkshopDetailsDto, d, {
            excludeExtraneousValues: true,
          }),
        ),
      },
    };
  }

  @Get('api/consultants/home')
  @UseGuards(JwtAuthGuard, ConsultantGuard)
  @Serialize()
  async getConsultantHome(@CurrentUser() user: User) {
    const consultant = await this.userService.findConsultantByUserId(user.id);
    if (!consultant) {
      throw new UnauthorizedException(
        'Consultant not found for the current user',
      );
    }
    const totalEarnings = await this.bookingService
      .totalEarningsByConsultant(consultant.id)
      .then((n) => Number(n));
    const avgRating = await this.reviewService.getAverageRatings(consultant.id);
    const bookingHistoty = await this.bookingService.findAll(
      {
        path: '',
        limit: 5,
        sortBy: [['createdAt', 'DESC']],
      },
      { consultant: { id: consultant.id } },
    );
    const recentActivity = await this.bookingService.findAll({
      path: '',
      limit: 5,
      sortBy: [['updatedAt', 'DESC']],
      filter: {
        status: `$in:${(BookingStatus.CANCELLED, BookingStatus.COMPLETED, BookingStatus.CONFIRMED)}`,
      },
    });
    return {
      message: 'Welcome to the Consultant Home Page',
      consultant: {
        id: consultant.id,
        name: user.name,
        profilePicture: user.profilePicture,
        totalEarnings,
        walletBalance: consultant.walletAmount,
        avgRating,
      },
      bookingHistoty: bookingHistoty?.data.map((d) =>
        plainToInstance(BookingHistoryDto, d, {
          excludeExtraneousValues: true,
          groups: [UserRole.CONSULTANT],
        }),
      ),
      recentActivity: recentActivity?.data.map((d) => {
        return {
          bookingUId: d.id,
          bookingId: d.bookingId,
          user: {
            id: d.user.id,
            name: d.user.name,
            profilePicture: d.user.profilePicture,
          },
          message: `Your booking with ${d.user.name} is ${d.status}`,
          timestamp: d.updatedAt,
        };
      }),
    };
  }

  @Get('admin')
  async adminHome(@Res() response: Response, @Req() req: Request) {
    return response.redirect('/admin/dashboard');
  }

  @Get('/admin/dashboard')
  @UseGuards(AuthGuard, AdminGuard)
  async adminDashboard(@Res() response: Response, @Req() req: Request) {
    const data = await this.appService.getDashboardData();

    return response.render('pages/dashboard.ejs', {
      title: 'Dashboard',
      page_title: 'Dashboard',
      folder: 'General',
      message: 'Welcome to the Dashboard',
      path: 'admin/dashboard',
      data,
    });
  }
}
