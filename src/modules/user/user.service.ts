import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  FilterOperator,
  paginate,
  Paginated,
  PaginateQuery,
} from 'nestjs-paginate';
import { User } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Consultant } from './entities/consultant.entity';
import {
  ActiveStatus,
  ConsultantVerificationStatus,
  UserRole,
} from '../../common/enums';
import { UpdateConsultantDto } from './dto/request/update-consultant.dto';
import { Category } from '../category/entities/category.entity';
import { CurrentUser } from './decorators/current-user.decorator';
import { UpdateRateDto } from './dto/request/update-rate.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Consultant)
    private consultantRepo: Repository<Consultant>,
  ) {}

  // Search Consultants
  async findConsultants(
    query: PaginateQuery,
    where?: any,
  ): Promise<Paginated<Consultant>> {
    const results = await paginate(query, this.consultantRepo, {
      relations: ['user', 'categories'],
      sortableColumns: [
        'yearsOfExperience',
        'rate',
        'services',
        'categories.name',
      ],
      searchableColumns: ['services', 'categories.name', 'bio', 'user.name'],
      filterableColumns: {
        ['services']: [
          FilterOperator.EQ,
          FilterOperator.CONTAINS,
          FilterOperator.IN,
        ],
        ['categories.name']: [FilterOperator.EQ, FilterOperator.CONTAINS],
        ['yearsOfExperience']: [
          FilterOperator.EQ,
          FilterOperator.GTE,
          FilterOperator.LTE,
        ],
        ['rate']: [FilterOperator.EQ, FilterOperator.GTE, FilterOperator.LTE],
      },
      where: {
        user: { status: ActiveStatus.ACTIVE },
        status: ConsultantVerificationStatus.APPROVED,
      },
      defaultSortBy: [['createdAt', 'DESC']],
      defaultLimit: 10,
      maxLimit: 100,
    });

    return results;
  }

  async findALLForAdmin(
    query: PaginateQuery,
    where?: any,
  ): Promise<Paginated<User>> {
    const results = await paginate(query, this.usersRepo, {
      sortableColumns: [
        'name',
        'email',
        'createdAt',
        'consultant.walletAmount',
        'consultant.rate',
        'consultant.status',
        'subscription',
        'subscription.status',
        'status',
      ],
      searchableColumns: [
        'name',
        'email',
        'consultant.categories.name',
        'consultant.status',
        'status',
        'id',
      ],
      relations: ['consultant', 'consultant.categories', 'subscription'],
      defaultSortBy: [['createdAt', 'DESC']],
      defaultLimit: 10,
      maxLimit: 100,
      filterableColumns: {
        role: true,
        'consultant.status': true,
        status: true,
        'subscription.status': true,
        'consultant.walletAmount': true,
      },
      where,
    });

    return results;
  }

  async findUsers(query: PaginateQuery, where?: any): Promise<Paginated<User>> {
    const results = await paginate(query, this.usersRepo, {
      sortableColumns: ['name', 'createdAt'],
      searchableColumns: ['name'],
      filterableColumns: {
        name: [FilterOperator.EQ, FilterOperator.CONTAINS],
        userName: [FilterOperator.EQ, FilterOperator.CONTAINS],
      },
      defaultLimit: 10,
      maxLimit: 100,
    });

    return results;
  }

  async payConsultant(consultantId: string) {
    const consultant = await this.findConsultant(consultantId);
    if (!consultant) throw new NotFoundException('Consultant not found!');
    consultant.walletAmount = 0;
    return this.consultantRepo.save(consultant);
  }

  // find client by email
  findOneByEmail(email: string) {
    return this.usersRepo.findOne({ where: { email } });
  }

  // find client by id
  findOne(id: string) {
    return this.usersRepo.findOne({ where: { id } });
  }

  // find consultant by consulatant Id
  async findConsultant(consultantId: string) {
    return this.consultantRepo.findOne({
      where: { id: consultantId },
      relations: ['user', 'categories'],
    });
  }

  async blockUnblockUser(userId: string) {
    const user = await this.findOne(userId);
    if (!user) throw new NotFoundException('User not found!');
    if (user.status === ActiveStatus.BLOCKED) {
      user.status = ActiveStatus.ACTIVE;
    } else {
      user.status = ActiveStatus.BLOCKED;
    }
    return this.usersRepo.save(user);
  }

  // find consultant by user id
  async findConsultantByUserId(userId: string) {
    return this.consultantRepo.findOne({
      where: { user: { id: userId } },
      relations: ['user', 'categories'],
    });
  }

  // create user
  create(attributes: Partial<User>) {
    const user = this.usersRepo.create(attributes);
    return this.usersRepo.save(user);
  }

  // unlink profilePicture from the file system
  private async unlinkprofilePicture(profilePicture: string) {
    const fs = await import('fs/promises');
    const path = `./uploads/profilePictures/${profilePicture}`;
    try {
      await fs.access(path);
      await fs.unlink(path);
    } catch (err) {
      console.error('Error unlinking profilePicture:', err);
    }
  }

  // update client profile
  async updateClient(id: string, attributes: Partial<User>) {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('user not found');
    }

    // User uploaded a new profilePicture
    if (attributes.profilePicture) {
      if (user.profilePicture) {
        await this.unlinkprofilePicture(user.profilePicture);
      }
    }

    Object.assign(user, { ...attributes, role: UserRole.CLIENT });
    return this.usersRepo.save(user);
  }

  async updateRate(consultantId: string, attributes: UpdateRateDto) {
    const consultant = await this.findConsultant(consultantId);
    if (!consultant) throw new NotFoundException('Consultant not found!');
    Object.assign(consultant, { rate: attributes.rate });
    return this.consultantRepo.save(consultant);
  }

  async updateConsultantStatus(
    consultantId: string,
    status: ConsultantVerificationStatus,
  ) {
    const consultant = await this.findConsultant(consultantId);
    if (!consultant) throw new NotFoundException('Consultant not found!');
    Object.assign(consultant, { status });
    return this.consultantRepo.save(consultant);
  }

  // update consultant profile
  async updateConsultant(
    userId: string,
    attributes: UpdateConsultantDto,
    @CurrentUser() user?: User,
  ) {
    return this.dataSource.transaction(async (manager) => {
      let consultant = await manager.findOne(Consultant, {
        where: { user: { id: userId } },
        relations: ['user', 'categories'],
      });

      if (!consultant) {
        const currentUser = await manager.findOneByOrFail(User, { id: userId });

        consultant = manager.create(Consultant, {
          user: currentUser,
        });
      }

      // Validate & assign categories
      if (attributes.categories?.length) {
        const categories = await manager.find(Category, {
          where: {
            name: In(attributes.categories),
          },
        });

        if (categories.length !== attributes.categories.length) {
          const found = new Set(categories.map((c) => c.name));

          const missing = attributes.categories.filter(
            (category) => !found.has(category),
          );

          throw new BadRequestException(
            `Categories not found: ${missing.join(', ')}`,
          );
        }

        consultant.categories = categories;
      }

      // Delete previous profilePicture if a new one is uploaded
      if (attributes.profilePicture && consultant.user?.profilePicture) {
        await this.unlinkprofilePicture(consultant.user.profilePicture);
      }

      // Update user
      Object.assign(consultant.user, {
        name: attributes.name ?? consultant.user.name,
        profilePicture:
          attributes.profilePicture ?? consultant.user.profilePicture,
        role: UserRole.CONSULTANT,
      });

      await manager.save(consultant.user);

      // Update consultant
      Object.assign(consultant, {
        bio: attributes.bio ?? consultant.bio,
        yearsOfExperience:
          attributes.yearsOfExperience ?? consultant.yearsOfExperience,
        services: attributes.services ?? consultant.services,
      });

      return manager.save(consultant);
    });
  }

  async update(
    id: string,
    attributes: Partial<User> & {
      removeprofilePicture?: boolean;
    },
  ) {
    const user = await this.findOne(id);

    if (!user) {
      if (attributes.profilePicture) {
        await this.unlinkprofilePicture(attributes.profilePicture);
      }

      throw new NotFoundException('user not found');
    }

    if (attributes.email && attributes.email !== user.email) {
      const existingEmail = await this.findOneByEmail(attributes.email);

      if (existingEmail) {
        if (attributes.profilePicture) {
          await this.unlinkprofilePicture(attributes.profilePicture);
        }

        throw new BadRequestException('This email is already taken!');
      }
    }

    // User selected "Remove current profilePicture"
    if (attributes.removeprofilePicture && user.profilePicture) {
      await this.unlinkprofilePicture(user.profilePicture);
      attributes.profilePicture = '';
    }

    // User uploaded a new profilePicture
    if (attributes.profilePicture) {
      if (user.profilePicture) {
        await this.unlinkprofilePicture(user.profilePicture);
      }
    }

    delete attributes.removeprofilePicture;

    Object.assign(user, attributes);

    return this.usersRepo.save(user);
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    if (!user) throw new NotFoundException('user not found');
    return this.usersRepo.softRemove(user);
  }

  async getUserAnalytics() {
    const totalUsers = await this.usersRepo
      .createQueryBuilder('users')
      .getCount();
    const usersByGender = await this.usersRepo
      .createQueryBuilder('users')
      .select('users.gender', 'gender')
      .addSelect('COUNT(users.gender)', 'countByGender')
      .groupBy('gender')
      .getRawMany();

    const deletedUsersCount = await this.usersRepo
      .createQueryBuilder('users')
      .withDeleted()
      .where('users.deletedAt IS NOT NULL')
      .getCount();

    const usersByAgeRange = await this.usersRepo
      .createQueryBuilder('users')
      .select(
        `
       CASE
       WHEN TIMESTAMPDIFF(YEAR, users.dob, CURDATE()) < 10 THEN '0-9'
       WHEN TIMESTAMPDIFF(YEAR, users.dob, CURDATE()) BETWEEN 10 AND 17 THEN '10-17'
      WHEN TIMESTAMPDIFF(YEAR, users.dob, CURDATE()) BETWEEN 18 AND 25 THEN '18-25'
      WHEN TIMESTAMPDIFF(YEAR, users.dob, CURDATE()) BETWEEN 26 AND 35 THEN '26-35'
      WHEN TIMESTAMPDIFF(YEAR, users.dob, CURDATE()) BETWEEN 36 AND 45 THEN '36-45'
      WHEN TIMESTAMPDIFF(YEAR, users.dob, CURDATE()) > 45 THEN '45+'
      ELSE 'Unknown'
    END
  `,
        'ageRange',
      )
      .addSelect('COUNT(*)', 'count')
      .groupBy('ageRange')
      .getRawMany();

    const userStats = await this.usersRepo
      .createQueryBuilder('users')
      .select('extract(year from users.createdAt)', 'year')
      .addSelect('extract(month from users.createdAt)', 'month')
      .addSelect('extract(day from users.createdAt)', 'day')
      .addSelect('count(*)', 'totalUsers')
      .groupBy('year')
      .addGroupBy('month')
      .addGroupBy('day')
      .orderBy('year', 'DESC')
      .addOrderBy('month', 'ASC')
      .addOrderBy('day', 'ASC')
      .getRawMany();

    return {
      totalUsers,
      usersByGender,
      deletedUsersCount,
      usersByAgeRange,
      userStats,
    };
  }
}
