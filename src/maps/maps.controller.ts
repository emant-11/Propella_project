import { Controller, Get, Query } from '@nestjs/common';
import { MapsService } from './maps.service';

@Controller('maps')
export class MapsController {
  constructor(private readonly mapsService: MapsService) {}

  @Get('geocode')
  async getCoordinates(@Query('address') address: string) {
    return this.mapsService.getCoordinates(address);
  }

  @Get('nearby')
  async getNearbyProperties(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius: number,
  ) {
    return this.mapsService.getNearbyProperties(lat, lng, radius);
  }
}