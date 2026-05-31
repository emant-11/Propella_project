import { Injectable } from '@nestjs/common';
import { Client } from '@googlemaps/google-maps-services-js';

@Injectable()
export class MapsService {
  private client: Client;

  constructor() {
    this.client = new Client({});
  }

  async getCoordinates(address: string): Promise<{ lat: number; lng: number }> {
    const response = await this.client.geocode({
      params: {
        address,
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    });

    const location = response.data.results[0].geometry.location;
    return {
      lat: location.lat,
      lng: location.lng,
    };
  }

  async getNearbyProperties(lat: number, lng: number, radius: number = 5000) {
    const response = await this.client.placesNearby({
      params: {
        location: { lat, lng },
        radius,
        type: 'real_estate_agency',
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    });
    return response.data.results;
  }
}