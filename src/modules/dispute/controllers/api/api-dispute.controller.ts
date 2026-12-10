import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  NotFoundException,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { DisputeService } from '../../dispute.service';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { ClientGuard } from '../../../../common/guards/client.guard';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { User } from '../../../user/entities/user.entity';
import { Serialize } from '../../../../common/interceptors/serialize.interceptor';
import { CreateDisputeDto } from '../../dto/req/create-dispute.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { DisputeDetailsDto } from '../../dto/res/dispute-details.dto';
import { plainToInstance } from 'class-transformer';
import { fileUploadInterceptor } from '../../../../common/interceptors/file-upload.intercepter';
import { unlinkFiles } from '../../../../utils/unlink-files';
import { EmailVerifyGuard } from '../../../../common/guards/email-verify.guard';

@Controller('api/disputes')
@UseGuards(JwtAuthGuard, ClientGuard, EmailVerifyGuard)
export class ApiDisputeController {
  constructor(private readonly disputeService: DisputeService) {}

  @Post()
  @UseInterceptors(
    fileUploadInterceptor({
      fieldName: 'attachments',
      destination: 'dispute-attachments',
      maxCount: 10,
    }),
  )
  @Serialize(DisputeDetailsDto)
  async create(
    @Body() createDisputeDto: CreateDisputeDto,
    @CurrentUser() user: User,
    @UploadedFiles() attachments: Express.Multer.File[],
  ) {
    try {
      let attachmentUrls;
      if (attachments.length) {
        attachmentUrls = attachments?.map((file) => file.filename);
      }
      const dispute = await this.disputeService.create(
        createDisputeDto,
        attachmentUrls,
        user.id,
      );
      return {
        message: 'Dispute created successfully',
        payload: dispute,
      };
    } catch (error) {
      await unlinkFiles(attachments);
      throw error;
    }
  }

  @Get()
  @Serialize()
  async findAll(@Paginate() query: PaginateQuery, @CurrentUser() user: User) {
    const result = await this.disputeService.findAll(query, user.id);
    return {
      message: 'Disputes retrieved successfully',
      payload: {
        ...result,
        data: result.data.map((dispute) =>
          plainToInstance(DisputeDetailsDto, dispute, {
            excludeExtraneousValues: true,
          }),
        ),
      },
    };
  }

  @Get(':id')
  @Serialize(DisputeDetailsDto)
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const dispute = await this.disputeService.findOne(id, user.id);
    if (!dispute) {
      throw new NotFoundException('Dispute not found!');
    }
    return dispute;
  }

  @Delete(':id')
  @Serialize()
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    await this.disputeService.remove(id, user.id);
    return 'Dispute deleted successfully';
  }
}
