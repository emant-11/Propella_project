import { Injectable } from '@nestjs/common';

@Injectable()
export class FraudService {
  detectFakePrice(price: number): boolean {
    return price < 1000 || price > 1000000000;
  }

  detectDuplicateListing(title: string, titles: string[]): boolean {
    return titles.filter(t => t.toLowerCase() === title.toLowerCase()).length > 1;
  }

  analyzeListing(listing: { price: number; title: string; titles: string[] }) {
    return {
      isFakePrice: this.detectFakePrice(listing.price),
      isDuplicate: this.detectDuplicateListing(listing.title, listing.titles),
      isSuspicious: this.detectFakePrice(listing.price) || 
                    this.detectDuplicateListing(listing.title, listing.titles),
    };
  }
}