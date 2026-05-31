import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from './property.entity';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property)
    private propertyRepository: Repository<Property>,
  ) {}

  async createProperty(userId: number, data: Partial<Property>): Promise<Property> {
    const property = this.propertyRepository.create({
      ...data,
      owner: { id: userId },
    });
    return this.propertyRepository.save(property);
  }

  async getProperties(filters?: { type?: string; minPrice?: number; maxPrice?: number }) {
    const query = this.propertyRepository.createQueryBuilder('property')
      .leftJoinAndSelect('property.owner', 'owner');

    if (filters?.type) {
      query.andWhere('property.type = :type', { type: filters.type });
    }
    if (filters?.minPrice) {
      query.andWhere('property.price >= :minPrice', { minPrice: filters.minPrice });
    }
    if (filters?.maxPrice) {
      query.andWhere('property.price <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    return query.getMany();
  }

  async getPropertyById(id: number): Promise<Property> {
    const property = await this.propertyRepository.findOne({
      where: { id },
      relations: ['owner'],
    });
    if (!property) throw new NotFoundException('Property not found');
    return property;
  }

  async updateProperty(id: number, data: Partial<Property>): Promise<Property> {
    await this.propertyRepository.update(id, data);
    return this.getPropertyById(id);
  }

  async deleteProperty(id: number): Promise<void> {
    await this.propertyRepository.delete(id);
  }

  async getPropertiesWithPagination(page: number = 1, limit: number = 10) {
    const [properties, total] = await this.propertyRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['owner'],
    });
    return {
      data: properties,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}