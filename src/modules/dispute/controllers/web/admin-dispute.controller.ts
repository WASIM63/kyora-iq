import {
  Controller,
  Get,
  Param,
  UseGuards,
  NotFoundException,
  Req,
  Res,
  Post,
  Body,
} from '@nestjs/common';
import { DisputeService } from '../../dispute.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { Request, Response } from 'express';
import { AuthGuard } from '../../../../common/guards/auth.guard';
import { plainToInstance } from 'class-transformer';
import { AdminDisputeDetailsDto } from '../../dto/res/admin-dispute-details.dt';

@Controller('admin/disputes')
@UseGuards(AuthGuard, AdminGuard)
export class AdminDisputeController {
  constructor(private readonly disputeService: DisputeService) {}

  @Get()
  async findAll(
    @Paginate() query: PaginateQuery,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const isAjax =
      request.xhr ||
      request.headers['accept']?.includes('application/json') ||
      request.headers['x-requested-with'] === 'XMLHttpRequest';

    if (isAjax) {
      const result = await this.disputeService.findAll(query);
      return response.json({
        data: result.data.map((dispute) => ({
          id: dispute.id,
          booking: {
            bookingUId: dispute.booking?.id,
            bookingId: dispute.booking?.bookingId,
            user: {
              id: dispute.booking?.user?.id,
              name: dispute.booking?.user?.name,
              email: dispute.booking?.user?.email,
            },
            category: {
              id: dispute.booking?.category?.id,
              name: dispute.booking?.category?.name,
            },
          },
          description: dispute.description,
          status: dispute.status,
        })),
        draw: Number(request.query.draw) || 1,
        recordsTotal: result.meta.totalItems,
        recordsFiltered: result.meta.totalItems,
      });
    }

    return response.render('pages/dispute/index.ejs', {
      title: 'Disputes',
      page_title: 'Dispute DataTable',
      folder: 'dispute',
      path: '/admin/disputes',
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const dispute = await this.disputeService.findOne(id);
    if (!dispute) {
      throw new NotFoundException('Dispute not found!');
    }

    return res.render('pages\\dispute\\show.ejs', {
      title: 'Dispute Details',
      page_title: 'Dispute Details',
      folder: 'dispute',
      dispute: plainToInstance(AdminDisputeDetailsDto, dispute, {
        excludeExtraneousValues: true,
      }),
      path: 'admin/disputes',
    });
  }

  @Post(':id/:action')
  async disputeAction(
    @Param('id') id: string,
    @Param('action') action: 'approve' | 'reject',
    @Body('resolutionNote') resolutionNote: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    console.log(id, action, resolutionNote, req.session);
    const dispute = await this.disputeService.findOne(id);
    if (!dispute) {
      throw new NotFoundException('Dispute not found!');
    }
    if (action !== 'approve' && action !== 'reject') {
      throw new NotFoundException('Invalid action!');
    }

    await this.disputeService.disputeAction(id, action, resolutionNote);
    req.flash('toast', {
      type: 'success',
      message: `Dispute ${action}d successfully!`,
    });
    return res.redirect('/admin/disputes/' + id);
  }
}
