import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { PromoCodeService } from '../../promo-code.service';
import { CreatePromoCodeDto } from '../../dto/req/create-promo-code.dto';
import { UpdatePromoCodeDto } from '../../dto/req/update-promo-code.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { plainToInstance } from 'class-transformer';
import { Request, Response } from 'express';
import { PromoCodeDetailsDto } from '../../dto/res/promo-code-details.dot';
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { AuthGuard } from '../../../../common/guards/auth.guard';

@Controller('admin/promo-codes')
@UseGuards(AuthGuard, AdminGuard)
export class AdminPromoCodeController {
  constructor(private readonly promoCodeService: PromoCodeService) {}

  @Post()
  async create(@Body() createPromoCodeDto: CreatePromoCodeDto) {
    try {
      const promoCode = await this.promoCodeService.create(createPromoCodeDto);
      return {
        success: true,
        message: 'Promo code created successfully',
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
      const result = await this.promoCodeService.findAll(query);
      return response.json({
        draw: Number(request.query.draw) || 1,
        recordsTotal: result.meta.totalItems,
        recordsFiltered: result.meta.totalItems,
        data: result.data.map((promoCode) =>
          plainToInstance(PromoCodeDetailsDto, promoCode),
        ),
      });
    }

    return response.render('pages/promo-code/index.ejs', {
      title: 'Promo Codes',
      page_title: 'Promo Codes',
      folder: 'Promo Codes',
      path: 'admin/promo-codes',
    });
  }

  @Patch(':id/active')
  async toggleActiveStatus(@Param('id') id: string) {
    try {
      await this.promoCodeService.toggleActiveStatus(id);
      return {
        success: true,
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePromoCodeDto: UpdatePromoCodeDto,
  ) {
    const config = await this.promoCodeService.update(id, updatePromoCodeDto);
    return {
      success: true,
      message: 'Promo code updated successfully',
    };
  }
}
