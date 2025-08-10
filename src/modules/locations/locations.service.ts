import { Injectable, Logger } from '@nestjs/common';
import { LocationsRepository, LocationData } from './locations.repository';
import { Location } from '../../entities/location.entity';

@Injectable()
export class LocationsService {
  private readonly logger = new Logger(LocationsService.name);

  constructor(
    private readonly locationsRepository: LocationsRepository,
  ) {}

  async findOrCreateLocation(locationString: string): Promise<Location> {
    this.logger.log(`Processing location: ${locationString}`);
    
    const locationData = await this.locationsRepository.parseLocationString(locationString);
    return await this.locationsRepository.findOrCreateLocation(locationData);
  }

  async findByDisplayName(displayName: string): Promise<Location | null> {
    return await this.locationsRepository.findByDisplayName(displayName);
  }

  async findAll(): Promise<Location[]> {
    return await this.locationsRepository.findAll();
  }

  async getLocationCount(): Promise<number> {
    return await this.locationsRepository.count();
  }
}