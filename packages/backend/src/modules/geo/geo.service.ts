import { Injectable } from '@nestjs/common';

@Injectable()
export class GeoService {
  async geocode(address: string) {
    // Placeholder: Integrate with Mapbox/Leaflet
    return {
      latitude: 0,
      longitude: 0,
      formattedAddress: address,
    };
  }

  async reverseGeocode(latitude: number, longitude: number) {
    return {
      address: `${latitude}, ${longitude}`,
    };
  }
}