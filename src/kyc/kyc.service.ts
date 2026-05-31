import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

export enum KycStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

@Injectable()
export class KycService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async submitKyc(userId: number, documents: { idCard: string; selfie: string }) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    // Simulate KYC verification
    const isVerified = documents.idCard && documents.selfie;

    user.kycStatus = isVerified ? KycStatus.VERIFIED : KycStatus.REJECTED;
    user.isVerified = isVerified ? true : false;
    await this.userRepository.save(user);

    return {
      status: user.kycStatus,
      message: isVerified ? 'KYC verified successfully!' : 'KYC rejected!',
    };
  }

  async getKycStatus(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    return {
      userId,
      kycStatus: user.kycStatus || KycStatus.PENDING,
      isVerified: user.isVerified || false,
    };
  }
}