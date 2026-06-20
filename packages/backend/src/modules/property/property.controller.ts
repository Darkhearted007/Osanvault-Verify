import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PropertyService } from './property.service';
import { JwtAuthGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@osanvault/shared';

@ApiTags('Properties')
@Controller('properties')
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a property record' })
  async create(@Body() body: any) {
    return this.propertyService.create(body);
  }

  @Get()
  @ApiOperation({ summary: 'Get all properties (public)' })
  async findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.propertyService.findAll(page, limit);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search properties by location' })
  async search(
    @Query('city') city?: string,
    @Query('state') state?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.propertyService.searchByLocation(city, state, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get property by ID' })
  async findOne(@Param('id') id: string) {
    return this.propertyService.findById(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete property (admin only)' })
  async remove(@Param('id') id: string) {
    return this.propertyService.remove(id);
  }
}