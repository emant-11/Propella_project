import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { ModeratePropertyDto } from './dto/moderate-property.dto';
import { UserQueryDto } from './dto/query-filters.dto';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // ─── USER MANAGEMENT ───────────────────────────────────────────

  async getAllUsers(query: UserQueryDto) {
    const { page = 1, limit = 20, search, status } = query;

    const qb = this.userRepository.createQueryBuilder('user');

    if (search) {
      qb.where(
        '(user.email ILIKE :search OR user.name ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status === 'blocked') {
      qb.andWhere('user.isBlocked = true');
    } else if (status === 'active') {
      qb.andWhere('user.isBlocked = false');
    }

    qb.orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async updateUserStatus(
    id: number,
    dto: UpdateUserStatusDto,
    admin: { id: number; email: string },
    ipAddress: string,
  ): Promise<object> {
    const user = await this.getUserById(id);

    const before = { isBlocked: user.isBlocked };

    if (dto.isBlocked !== undefined) {
      user.isBlocked = dto.isBlocked;
    }

    const updated = await this.userRepository.save(user);

    const action = dto.isBlocked ? 'BLOCK_USER' : 'UNBLOCK_USER';

    this.logger.log(
      `[AUDIT] Admin ${admin.email} performed ${action} on User ${id} | Reason: ${dto.reason ?? 'Not specified'} | IP: ${ipAddress}`,
    );

    return {
      message: `User ${dto.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      user: {
        id: updated.id,
        email: updated.email,
        isBlocked: updated.isBlocked,
      },
      audit: {
        action,
        performedBy: admin.email,
        reason: dto.reason ?? 'Not specified',
        before,
        after: { isBlocked: updated.isBlocked },
        timestamp: new Date().toISOString(),
      },
    };
  }

  async deleteUser(
    id: number,
    admin: { id: number; email: string },
    ipAddress: string,
  ): Promise<object> {
    const user = await this.getUserById(id);
    const userEmail = user.email;

    await this.userRepository.remove(user);

    this.logger.log(
      `[AUDIT] Admin ${admin.email} performed DELETE_USER on User ${id} (${userEmail}) | IP: ${ipAddress}`,
    );

    return {
      message: `User ${id} (${userEmail}) deleted successfully`,
      audit: {
        action: 'DELETE_USER',
        performedBy: admin.email,
        deletedUserId: id,
        deletedUserEmail: userEmail,
        timestamp: new Date().toISOString(),
      },
    };
  }

  // ─── PROPERTY MODERATION ────────────────────────────────────────

  async getAllProperties(query: UserQueryDto) {
    return {
      message: 'Property management will be available when Property entity is connected',
      data: [],
      meta: { total: 0, page: query.page, limit: query.limit },
    };
  }

  async moderateProperty(
    id: number,
    dto: ModeratePropertyDto,
    admin: { id: number; email: string },
    ipAddress: string,
  ): Promise<object> {
    this.logger.log(
      `[AUDIT] Admin ${admin.email} performed MODERATE_PROPERTY on Property ${id} | Status: ${dto.status} | IP: ${ipAddress}`,
    );

    return {
      message: `Property ${id} moderation action recorded`,
      moderation: {
        propertyId: id,
        newStatus: dto.status,
        reason: dto.reason ?? 'Not specified',
        adminNotes: dto.adminNotes ?? '',
        performedBy: admin.email,
        timestamp: new Date().toISOString(),
      },
    };
  }
}