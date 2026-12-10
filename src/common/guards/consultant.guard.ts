import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConsultantVerificationStatus, UserRole } from '../enums';
import { InjectRepository } from '@nestjs/typeorm';
import { Consultant } from '../../modules/user/entities/consultant.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ConsultantGuard implements CanActivate {
  constructor(
    @InjectRepository(Consultant)
    private consultantRepo: Repository<Consultant>,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    // const res = context.switchToHttp().getResponse();

    if (request.user && request.user?.role === UserRole.CONSULTANT) {
      const consultant = await this.consultantRepo.findOne({
        where: { user: { id: request.user.id } },
        relations: ['user'],
      });
      return consultant?.status === ConsultantVerificationStatus.APPROVED;
    }
    return false;
  }
}
