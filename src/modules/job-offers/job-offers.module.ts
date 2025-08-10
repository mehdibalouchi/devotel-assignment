import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobOffer } from '../../entities/job-offer.entity';
import { JobOffersService } from './job-offers.service';
import { JobOffersRepository } from './job-offers.repository';
import { JobOffersController } from './job-offers.controller';
import { CompaniesModule } from '../companies/companies.module';
import { LocationsModule } from '../locations/locations.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([JobOffer]),
    CompaniesModule,
    LocationsModule,
  ],
  controllers: [JobOffersController],
  providers: [JobOffersService, JobOffersRepository],
  exports: [JobOffersService, JobOffersRepository],
})
export class JobOffersModule {}