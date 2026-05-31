import { Controller, Post, Body } from '@nestjs/common';
import { FraudService } from './fraud.service';

@Controller('fraud')
export class FraudController {
  constructor(private readonly fraudService: FraudService) {}

  @Post('analyze')
  analyzeListing(@Body() listing: { price: number; title: string; titles: string[] }) {
    return this.fraudService.analyzeListing(listing);
  }
}