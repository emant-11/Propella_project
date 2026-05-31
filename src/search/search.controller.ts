import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('properties')
  searchProperties(@Query('q') query: string) {
    return this.searchService.searchProperties(query);
  }

  @Get('autocomplete')
  autocomplete(@Query('q') query: string) {
    return this.searchService.autocomplete(query);
  }

  @Get('fuzzy')
  fuzzySearch(@Query('q') query: string) {
    return this.searchService.fuzzySearch(query);
  }
}