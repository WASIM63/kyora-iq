import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
  Res,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Post,
  Patch,
} from '@nestjs/common';
import { UserService } from '../../user.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { plainToInstance } from 'class-transformer';
import { AuthGuard } from '../../../../common/guards/auth.guard';
import { Request, Response } from 'express';
import { UserDetailDto } from '../../dto/response/user-detail.dto';
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { UpdateUserByAdminDto } from '../../dto/request/update-userByAdmin.dto';
import { fileUploadInterceptor } from '../../../../common/interceptors/file-upload.intercepter';
import { ConsultantVerificationStatus } from '../../../../common/enums';
import { sendMail } from '../../../../utils/sendMail';
import { ConsultantProfileDetailsDto } from '../../dto/response/consultant-profile-details.dto';
import { UpdateRateDto } from '../../dto/request/update-rate.dto';

@Controller('admin/users')
@UseGuards(AuthGuard, AdminGuard)
export class AdminUserController {
  constructor(private userService: UserService) {}

  @Get('consultants')
  async getConsultantList(
    @Req() request: Request,
    @Paginate() query: PaginateQuery,
    @Res() res: Response,
  ) {
    const isAjax =
      request.xhr ||
      request.headers['accept']?.includes('application/json') ||
      request.headers['x-requested-with'] === 'XMLHttpRequest';

    if (isAjax) {
      const where = {
        role: 'consultant',
      };
      const users = await this.userService.findALLForAdmin(query, where);

      return res.json({
        data: users.data.map((user) => ({
          id: user?.id,
          name: user.name,
          email: user.email,
          status: user.status,
          consultant: {
            id: user.consultant?.id,
            categories: user.consultant?.categories,
            walletAmount: user.consultant?.walletAmount,
            rate: user.consultant?.rate,
            status: user.consultant?.status,
          },
        })),
        draw: Number(request.query.draw) || 1,
        recordsTotal: users.meta.totalItems,
        recordsFiltered: users.meta.totalItems,
      });
    }

    return res.render('pages/users/consultant/index', {
      title: 'Consultant List',
      page_title: 'Consultant DataTable',
      folder: 'Consultant',
      path: 'admin/consultants',
    });
  }

  @Get('pending-verifications')
  async pendingVerificationList(
    @Req() request: Request,
    @Paginate() query: PaginateQuery,
    @Res() res: Response,
  ) {
    const isAjax =
      request.xhr ||
      request.headers['accept']?.includes('application/json') ||
      request.headers['x-requested-with'] === 'XMLHttpRequest';

    if (isAjax) {
      const where = {
        role: 'consultant',
        'consultant.status': ConsultantVerificationStatus.PENDING,
      };
      const users = await this.userService.findALLForAdmin(query, where);

      return res.json({
        data: users.data.map((user) => ({
          id: user?.id,
          name: user.name,
          email: user.email,
          consultant: {
            id: user.consultant?.id,
            categories: user.consultant?.categories,
            services: user.consultant?.services,
          },
        })),
        draw: Number(request.query.draw) || 1,
        recordsTotal: users.meta.totalItems,
        recordsFiltered: users.meta.totalItems,
      });
    }

    return res.render('pages/pending-verification/index.ejs', {
      title: 'Pending Verification List',
      page_title: 'Pending Verification DataTable',
      folder: 'Consultant',
      path: 'admin/pending-verifications',
    });
  }

  @Patch('pending-verifications/consultants/:id/:action')
  async updatePendingVerificationStatus(
    @Param('id') id: string,
    @Param('action') action: 'approve' | 'reject',
    @Res() res: Response,
  ) {
  
    const consultant = await this.userService.findConsultant(id);
    if (!consultant) throw new NotFoundException('Consultant not found!');

    if (consultant.status !== ConsultantVerificationStatus.PENDING) {
      return res
        .status(400)
        .json({ error: 'Consultant verification status is not pending.' });
    }
    const newStatus =
      action === 'approve'
        ? ConsultantVerificationStatus.APPROVED
        : ConsultantVerificationStatus.REJECTED;

    consultant.status = newStatus;
    await this.userService.updateConsultantStatus(consultant.id, newStatus);
    return res.json({ success: true, newStatus });
  }

  @Get('pending-verifications/consultants/:id')
  async getPendingVerificationById(
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const consultant = await this.userService.findConsultant(id);
    if (!consultant) throw new NotFoundException('Consultant not found!');

    return res.render('pages/pending-verification/show', {
      title: 'Pending Verification Detail',
      page_title: 'Pending Verification Detail',
      folder: 'Consultant',
      data: {
        ...plainToInstance(ConsultantProfileDetailsDto, consultant, {
          excludeExtraneousValues: true,
          groups: ['pending-verification'],
        }),
      },
      path: 'admin/pending-verifications',
    });
  }

  @Get('clients')
  async getClientList(
    @Req() request: Request,
    @Paginate() query: PaginateQuery,
    @Res() res: Response,
  ) {
    const isAjax =
      request.xhr ||
      request.headers['accept']?.includes('application/json') ||
      request.headers['x-requested-with'] === 'XMLHttpRequest';

    if (isAjax) {
      const where = {
        // 'subscription.status': 'active',
        role: 'client',
      };
      const users = await this.userService.findALLForAdmin(query, where);

      return res.json({
        data: users.data.map((user) => ({
          id: user?.id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture,
          subscription: {
            id: user.subscription?.[0]?.id,
            status: user.subscription?.[0]?.status || 'false',
          },
          status: user.status,
        })),
        draw: Number(request.query.draw) || 1,
        recordsTotal: users.meta.totalItems,
        recordsFiltered: users.meta.totalItems,
      });
    }

    return res.render('pages/users/client/index', {
      title: 'Client List',
      page_title: 'Client DataTable',
      folder: 'Client',
      path: 'admin/clients',
    });
  }

  @Post('/:id/pay-consultant')
  async payConsultant(@Param('id') id: string, @Res() res: Response) {
    await this.userService.payConsultant(id);
    return res.json({ success: true });
  }

  @Post(':id/send-mail')
  async sendMail(
    @Param('id') id: string,
    @Body() body: { subject: string; body: string },
    @Res() res: Response,
  ) {
    console.log('Send mail request received for user ID:', id, 'Body:', body);
    const consultant = await this.userService.findConsultant(id);
    if (!consultant) {
      return res.status(404).json({ error: 'Consultant not found' });
    }
    await sendMail(consultant?.user?.email, body.subject, body.body);
    return res.json({ success: true });
  }

  @Get('consultants/:id')
  async getConsultantById(@Param('id') id: string, @Res() res: Response) {
    const consultant = await this.userService.findConsultant(id);

    if (!consultant) throw new NotFoundException('Consultant not found!');

    return res.render('pages/users/consultant/show', {
      title: 'Consultant Detail',
      page_title: 'Consultant Detail',
      folder: 'Consultant',
      data: {
        ...plainToInstance(ConsultantProfileDetailsDto, consultant, {
          excludeExtraneousValues: true,
          groups: ['consultant-detail'],
        }),
      },
      path: 'admin/users/consultants',
    });
  }

  @Patch(':id/block')
  async blockUnblockUser(@Param('id') id: string, @Res() res: Response) {
    const user = await this.userService.findOne(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await this.userService.blockUnblockUser(user.id);
    return res.json({ success: true });
  }

  @Get('/:id')
  async getUserById(@Param('id') id: string, @Res() res: Response) {
    const user = await this.userService.findOne(id);

    if (!user) return res.redirect('/users');

    return res.render('pages/user/show', {
      title: 'User Detail',
      page_title: 'User Detail',
      folder: 'User',
      data: {
        user: plainToInstance(UserDetailDto, user),
      },
      path: 'admin/users',
    });
  }

  @Patch('consultants/:id/rate')
  async updateRate(
    @Param('id') id: string,
    @Body() UpdateRateDto: UpdateRateDto,
    @Res() res: Response,
  ) {
    const consultant = await this.userService.findConsultant(id);
    if (!consultant) throw new NotFoundException('Consultant not found!');

    await this.userService.updateRate(consultant.id, UpdateRateDto);
    return res.json({ success: true });
  }

  @Put('/:id/update')
  @UseInterceptors(
    fileUploadInterceptor({
      fieldName: 'profilePicture',
      destination: 'profilePictures',
    }),
  )
  async updateUserById(
    @Param('id') id: string,
    @Body() body: UpdateUserByAdminDto,
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() profilePicture: Express.Multer.File,
  ) {
    if (profilePicture) {
      // @ts-ignore
      body.profilePicture = profilePicture.filename;
    }
    const user = await this.userService.findOne(id);
    if (!user) {
      console.error('User not found');
    }

    await this.userService.update(id, body);
    req.flash('toast', {
      message: 'Updated successfully.',
      type: 'success',
    });
    return res.redirect('/admin/users/' + id);
  }

  @Delete('/:id')
  async deleteUser(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.userService.remove(id);
    req.flash('toast', {
      message: 'Deleted successfully.',
      type: 'success',
    });
    return res.redirect('/admin/users');
  }
}
