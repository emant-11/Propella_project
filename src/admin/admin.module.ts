import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';

import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminAuthService } from './admin-auth.service';
import { AdminStatsService } from './admin-stats.service';

import { Admin } from '../entities/admin.entity';
import { User } from '../entities/user.entity';

import { AdminJwtStrategy } from '../common/strategies/admin-jwt.strategy';

@Module({
  imports: [
    ConfigModule,
    PassportModule,
    TypeOrmModule.forFeature([Admin, User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('ADMIN_JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<any>('ADMIN_JWT_EXPIRES_IN'),
        },
      }),
    }),
  ],
  controllers: [AdminController],
  providers: [
    AdminService,
    AdminAuthService,
    AdminStatsService,
    AdminJwtStrategy,
  ],
  exports: [AdminAuthService],
})
export class AdminModule {}