import { Controller, Get, Post, Delete, Param, Request } from '@nestjs/common';
import { FavoritesService } from './favorites.service';

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  async getFavorites(@Request() req) {
    // Temporary: use user ID 1 for testing
    const userId = req.user?.id || 1;
    return await this.favoritesService.findAll(userId);
  }

  @Post(':propertyId')
  async addFavorite(@Param('propertyId') propertyId: string, @Request() req) {
    const userId = req.user?.id || 1;
    return await this.favoritesService.addFavorite(userId, parseInt(propertyId));
  }

  @Delete(':propertyId')
  async removeFavorite(@Param('propertyId') propertyId: string, @Request() req) {
    const userId = req.user?.id || 1;
    return await this.favoritesService.removeFavorite(userId, parseInt(propertyId));
  }
}