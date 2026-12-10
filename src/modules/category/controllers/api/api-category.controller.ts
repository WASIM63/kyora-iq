import { Controller, Get } from '@nestjs/common';
import { CategoryService } from '../../category.service';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';

@Controller('api/categories')
export class ApiCategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Serialize()
  async findAllCategories() {
    const result = await this.categoryService.findAll();
    return {
      message: 'Categories fetched successfully',
      payload: result,
    };
  }
}
