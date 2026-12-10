import { forwardRef, Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Category } from './entities/category.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiCategoryController } from './controllers/api/api-category.controller';
import { UserModule } from '../user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([Category]), forwardRef(() => UserModule)],
  controllers: [ApiCategoryController],
  providers: [CategoryService],
  exports: [CategoryService],
})
export class CategoryModule {}
