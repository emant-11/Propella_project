import { Controller, Get, Param } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';

@Controller('recommendations')
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Get(':userId')
  getRecommendations(@Param('userId') userId: number) {
    return this.recommendationService.getRecommendations(userId);
  }
}