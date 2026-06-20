import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GeoService } from './geo.service';

@ApiTags('Geolocation')
@Controller('geo')
export class GeoController {
  constructor(private readonly geoService: GeoService) {}

  @Get('geocode')
  @ApiOperation({ summary: 'Geocode an address' })
  async geocode(@Query('address') address: string) {
    return this.geoService.geocode(address);
  }

  @Get('reverse')
  @ApiOperation({ summary: 'Reverse geocode coordinates' })
  async reverseGeocode(
    @Query('lat') latitude: number,
    @Query('lng') longitude: number,
  ) {
    return this.geoService.reverseGeocode(latitude, longitude);
  }
}