import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { FilterOperator, paginate, PaginateQuery } from 'nestjs-paginate';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Repository } from 'typeorm';

interface CategoryListItem {
  id: string;
  name: string;
  startingRate: string | number | null;
  totalBookings: string | number;
}

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}
  create(createCategoryDto: CreateCategoryDto) {
    return 'This action adds a new category';
  }

  findAll(limit?: number) {
    return this.categoryRepo
      .createQueryBuilder('category')
      .leftJoin('consultants_categories', 'cc', 'cc.categoriesId = category.id')
      .leftJoin('consultants', 'consultant', 'consultant.id = cc.consultantsId')
      .leftJoin('bookings', 'booking', 'booking.categoryId = category.id')
      .select('category.id', 'id')
      .addSelect('category.name', 'name')
      .addSelect('MIN(consultant.rate)', 'startingRate')
      .addSelect('COUNT(booking.id)::integer', 'totalBookings')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .limit(limit)
      .getRawMany();
  }

  findOne(id: number) {
    return `This action returns a #${id} category`;
  }

  update(id: number, updateCategoryDto: UpdateCategoryDto) {
    return `This action updates a #${id} category`;
  }

  remove(id: number) {
    return `This action removes a #${id} category`;
  }
}
