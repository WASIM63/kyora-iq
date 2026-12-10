import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { WorkshopService } from '../../workshop.service';
import { AuthGuard } from '../../../../common/guards/auth.guard';
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { AdminWorkshopDetailsDto } from '../../dto/res/admin-workshop-details.dto';
import { CreateWorkshopDto } from '../../dto/req/create-workshop.dto';
import { UpdateWorkshopDto } from '../../dto/req/update-workshop.dto';

@Controller('admin/workshops')
@UseGuards(AuthGuard, AdminGuard)
export class AdminWorkshopController {
  constructor(private readonly workshopService: WorkshopService) {}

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
      const result = await this.workshopService.findAll(query);
      return response.json({
        data: result.data.map((workshop) => {
          const startTime = new Date(workshop.scheduledAt);
          const endTime = new Date(workshop.endAt);
          const status =
            startTime > new Date()
              ? 'upcoming'
              : endTime > new Date()
                ? 'live'
                : 'completed';
          return {
            id: workshop.id,
            topic: workshop.topic,
            scheduledAt: workshop.scheduledAt,
            endAt: workshop.endAt,
            durationMinutes: workshop.durationMinutes,
            status: status,
          };
        }),
        draw: Number(request?.query?.draw) || 1,
        recordsTotal: result.meta.totalItems,
        recordsFiltered: result.meta.totalItems,
      });
    }

    return response.render('pages/workshop/index.ejs', {
      title: 'Workshops',
      page_title: 'Workshops',
      folder: 'workshop',
      path: 'admin/workshops',
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    const workshop = await this.workshopService.findOne(id);

    return response.render('pages/workshop/show.ejs', {
      title: 'Workshop Details',
      page_title: 'Workshop Details',
      folder: 'workshop',
      path: 'admin/workshops',
      workshop: plainToInstance(AdminWorkshopDetailsDto, workshop, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Post()
  async createWorkshop(
    @Body() body: CreateWorkshopDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const workshop = await this.workshopService.create(body);
    request.flash('toast', {
      type: 'success',
      message: 'Workshop created successfully',
    });
    return response.redirect('/admin/workshops/' + workshop.id);
  }

  @Patch(':id')
  async updateWorkshop(
    @Param('id') id: string,
    @Body() body: UpdateWorkshopDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    await this.workshopService.update(id, body);
    request.flash('toast', {
      type: 'success',
      message: 'Workshop updated successfully',
    });
    return response.redirect('/admin/workshops/' + id);
  }

  @Delete(':id')
  async removeWorkshop(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    await this.workshopService.remove(id);
    request.flash('toast', {
      type: 'success',
      message: 'Workshop removed successfully',
    });
    return response.redirect('/admin/workshops');
  }
}
