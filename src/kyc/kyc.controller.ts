import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { KycService } from './kyc.service';

@Controller('kyc')
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post('submit/:userId')
  submitKyc(
    @Param('userId') userId: number,
    @Body() documents: { idCard: string; selfie: string },
  ) {
    return this.kycService.submitKyc(userId, documents);
  }

  @Get('status/:userId')
  getKycStatus(@Param('userId') userId: number) {
    return this.kycService.getKycStatus(userId);
  }
}