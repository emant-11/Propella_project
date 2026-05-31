import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../favorites/favorite.entity';

@Injectable()
export class RecommendationService {
  constructor(
    @InjectRepository(Favorite)
    private favoriteRepository: Repository<Favorite>,
  ) {}

  async getRecommendations(userId: number): Promise<any[]> {
    const favorites = await this.favoriteRepository.find({
      where: { user: { id: userId } } as any,
    });
    return favorites.map(f => ({ propertyId: f.propertyId }));
  }
}