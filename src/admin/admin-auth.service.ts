import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Admin } from '../entities/admin.entity';
import { CreateAdminDto } from './dto/create-admin.dto';
import { LoginAdminDto } from './dto/login-admin.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AdminAuthService {
  private readonly logger = new Logger(AdminAuthService.name);

  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async login(dto: LoginAdminDto) {
    // Step 1: Find admin by email
    const admin = await this.adminRepository.findOne({
      where: { email: dto.email },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Step 2: Check if account is active
    if (!admin.isActive) {
      throw new UnauthorizedException(
        'Your admin account has been deactivated. Contact super admin.',
      );
    }

    // Step 3: Compare password with stored hash
    const isPasswordValid = await bcrypt.compare(dto.password, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Step 4: Update last login timestamp
    await this.adminRepository.update(admin.id, {
      lastLoginAt: new Date(),
    });

    // Step 5: Create JWT payload
    const payload = {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
      isAdmin: true,
    };

    // Step 6: Sign token with ADMIN_JWT_SECRET
    const token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('ADMIN_JWT_SECRET'),
      expiresIn: this.configService.get<any>('ADMIN_JWT_EXPIRES_IN'),
    });

    return {
      message: 'Login successful',
      accessToken: token,
      admin: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
        firstName: admin.firstName,
        lastName: admin.lastName,
      },
    };
  }

  async createAdmin(dto: CreateAdminDto) {
    // Check if email already exists
    const existing = await this.adminRepository.findOne({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException(
        `Admin with email ${dto.email} already exists`,
      );
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(dto.password, 12);

    // Create and save admin
    const admin = this.adminRepository.create({
      ...dto,
      password: hashedPassword,
      role: dto.role ?? Role.ADMIN,
    });

    const saved = await this.adminRepository.save(admin);

    return {
      message: 'Admin account created successfully',
      admin: {
        id: saved.id,
        email: saved.email,
        role: saved.role,
        firstName: saved.firstName,
        lastName: saved.lastName,
        createdAt: saved.createdAt,
      },
    };
  }

  async findAdminById(id: number) {
    const admin = await this.adminRepository.findOne({
      where: { id },
      select: [
        'id',
        'email',
        'firstName',
        'lastName',
        'role',
        'isActive',
        'lastLoginAt',
        'createdAt',
      ],
    });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    return admin;
  }

  async listAdmins() {
    return this.adminRepository.find({
      select: [
        'id',
        'email',
        'firstName',
        'lastName',
        'role',
        'isActive',
        'lastLoginAt',
        'createdAt',
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async seedSuperAdmin(): Promise<void> {
    const existing = await this.adminRepository.findOne({
      where: { role: Role.SUPER_ADMIN },
    });

    if (!existing) {
      const hashed = await bcrypt.hash('SuperAdmin@123', 12);
      await this.adminRepository.save({
        email: 'superadmin@propella.ai',
        password: hashed,
        firstName: 'Super',
        lastName: 'Admin',
        role: Role.SUPER_ADMIN,
        isActive: true,
      });
      this.logger.log(
        '✅ Super Admin seeded — Email: superadmin@propella.ai | Password: SuperAdmin@123',
      );
    }
  }
}
