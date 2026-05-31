import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  createProperty(@Body() data: any, @Request() req) {
    return this.propertiesService.createProperty(req.user.sub, data);
  }

  @Get()
  getProperties(
    @Query('type') type?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
  ) {
    return this.propertiesService.getProperties({ type, minPrice, maxPrice });
  }

  @Get('paginated')
  getPropertiesWithPagination(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.propertiesService.getPropertiesWithPagination(page, limit);
  }

  @Get(':id')
  getPropertyById(@Param('id') id: number) {
    return this.propertiesService.getPropertyById(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  updateProperty(@Param('id') id: number, @Body() data: any) {
    return this.propertiesService.updateProperty(id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  deleteProperty(@Param('id') id: number) {
    return this.propertiesService.deleteProperty(id);
  }
}