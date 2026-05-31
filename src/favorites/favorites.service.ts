import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './favorite.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoritesRepository: Repository<Favorite>,
  ) {}

  async findAll(userId: number) {
    return await this.favoritesRepository.find({
      where: { userId },
    });
  }

  async addFavorite(userId: number, propertyId: number) {
    const favorite = this.favoritesRepository.create({ userId, propertyId });
    return await this.favoritesRepository.save(favorite);
  }

  async removeFavorite(userId: number, propertyId: number) {
    return await this.favoritesRepository.delete({ userId, propertyId });
  }
}