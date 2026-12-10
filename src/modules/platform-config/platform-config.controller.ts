import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Res,
} from '@nestjs/common';
import { PlatformConfigService } from './platform-config.service';
import { CreatePlatformConfigDto } from './dto/create-platform-config.dto';
import { UpdatePlatformConfigDto } from './dto/update-platform-config.dto';
import { AdminGuard } from '../../common/guards/admin.guard';
import { AuthGuard } from '../../common/guards/auth.guard';
import { plainToInstance } from 'class-transformer';
import { PlatformConfigDetailsDto } from './dto/platform-config-details.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Request, Response } from 'express';

@Controller('admin/platform-configs')
@UseGuards(AuthGuard, AdminGuard)
export class PlatformConfigController {
  constructor(private readonly platformConfigService: PlatformConfigService) {}

  @Post()
  async create(@Body() createPlatformConfigDto: CreatePlatformConfigDto) {
    try {
      const config = await this.platformConfigService.create(
        createPlatformConfigDto,
      );
      return {
        success: true,
        message: 'Platform config created successfully',
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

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
      const result = await this.platformConfigService.findAll(query);
      return response.json({
        draw: Number(request.query.draw) || 1,
        recordsTotal: result.meta.totalItems,
        recordsFiltered: result.meta.totalItems,
        data: result.data.map((config) =>
          plainToInstance(PlatformConfigDetailsDto, config),
        ),
      });
    }

    return response.render('pages/platform-config/index.ejs', {
      title: 'Platform Configs',
      page_title: 'Platform Configs',
      folder: 'Platform Configs',
      path: 'admin/platform-configs',
    });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePlatformConfigDto: UpdatePlatformConfigDto,
    @Res() response: Response,
  ) {
    try {
      const config = await this.platformConfigService.update(
        id,
        updatePlatformConfigDto,
      );
      return response.json({
        success: true,
        message: 'Platform config updated successfully',
      });
    } catch (error) {
      console.log('Error updating platform config:', error);
      return response.json({ success: false, message: error.message });
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      await this.platformConfigService.remove(id);
      return {
        success: true,
        message: 'Platform config deleted successfully',
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}
