import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from '../../database/entities/property.entity';

@Injectable()
export class PropertyService {
  constructor(
    @InjectRepository(Property)
    private readonly propertyRepository: Repository<Property>,
  ) {}

  async create(dto: {
    documentId: string;
    title: string;
    description?: string;
    address: string;
    city: string;
    state: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    parcelId?: string;
    areaSize?: number;
    areaUnit?: string;
  }): Promise<Property> {
    const property = this.propertyRepository.create({
      ...dto,
      country: dto.country ?? 'Nigeria',
    });
    return this.propertyRepository.save(property);
  }

  async findById(id: string): Promise<Property | null> {
    return this.propertyRepository.findOne({
      where: { id },
      relations: ['document'],
    });
  }

  async findByDocumentId(documentId: string): Promise<Property | null> {
    return this.propertyRepository.findOne({
      where: { documentId },
    });
  }

  async findByParcelId(parcelId: string): Promise<Property | null> {
    return this.propertyRepository.findOne({
      where: { parcelId },
      relations: ['document'],
    });
  }

  async searchByLocation(
    city?: string,
    state?: string,
    page = 1,
    limit = 20,
  ) {
    const where: any = {};
    if (city) where.city = city;
    if (state) where.state = state;

    const [properties, total] = await this.propertyRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { properties, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findAll(page = 1, limit = 20) {
    const [properties, total] = await this.propertyRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['document'],
    });

    return { properties, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async remove(id: string): Promise<void> {
    const result = await this.propertyRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Property not found');
    }
  }
}