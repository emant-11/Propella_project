import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { PineconeService } from './pinecone.service';

@Controller('pinecone')
export class PineconeController {
  constructor(private readonly pineconeService: PineconeService) {}

  @Post('index')
  upsertProperty(@Body() property: { id: string; title: string; location: string; price: number }) {
    return this.pineconeService.upsertProperty(property);
  }

  @Get('search')
  searchSimilarProperties(@Query('q') query: string) {
    return this.pineconeService.searchSimilarProperties(query);
  }
}