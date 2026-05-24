import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class AdminStatsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);

    const [
      totalUsers,
      blockedUsers,
      newUsersToday,
      newUsersThisWeek,
      newUsersThisMonth,
    ] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { isBlocked: true } }),
      this.userRepository
        .createQueryBuilder('u')
        .where('u.createdAt >= :today', { today })
        .getCount(),
      this.userRepository
        .createQueryBuilder('u')
        .where('u.createdAt >= :weekAgo', { weekAgo })
        .getCount(),
      this.userRepository
        .createQueryBuilder('u')
        .where('u.createdAt >= :monthAgo', { monthAgo })
        .getCount(),
    ]);

    return {
      users: {
        total: totalUsers,
        active: totalUsers - blockedUsers,
        blocked: blockedUsers,
        newToday: newUsersToday,
        newThisWeek: newUsersThisWeek,
        newThisMonth: newUsersThisMonth,
      },
      properties: {
        total: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
        note: 'Will be populated when Property entity is connected',
      },
      generatedAt: new Date().toISOString(),
    };
  }

  async getUserGrowthChart(days: number = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const result = await this.userRepository
      .createQueryBuilder('u')
      .select('DATE(u.createdAt)', 'date')
      .addSelect('COUNT(*)', 'count')
      .where('u.createdAt >= :since', { since })
      .groupBy('DATE(u.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    return {
      period: `Last ${days} days`,
      data: result,
    };
  }
}
