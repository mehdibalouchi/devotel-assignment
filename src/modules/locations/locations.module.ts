import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocationsService } from './locations.service';
import { LocationsRepository } from './locations.repository';
import { Location } from '../../entities/location.entity';
import { City } from '../../entities/city.entity';
import { State } from '../../entities/state.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Location, City, State])],
  providers: [LocationsService, LocationsRepository],
  exports: [LocationsService, LocationsRepository],
})
export class LocationsModule {}