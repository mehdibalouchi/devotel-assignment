import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { JobOffersModule } from './modules/job-offers/job-offers.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { LocationsModule } from './modules/locations/locations.module';
import { HttpClientService } from './services/api-client/http-client.service';
import { JobProviderClientService } from './services/api-client/job-provider-client.service';
import { Provider1TransformerService } from './services/transformation/provider1-transformer.service';
import { Provider2TransformerService } from './services/transformation/provider2-transformer.service';
import { TransformationService } from './services/transformation/transformation.service';
import { JobSyncService } from './services/scheduler/job-sync.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'password'),
        database: configService.get('DB_NAME', 'job_aggregator'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: false,
      }),
    }),
    ScheduleModule.forRoot(),
    JobOffersModule,
    CompaniesModule,
    LocationsModule,
  ],
  providers: [
    HttpClientService,
    JobProviderClientService,
    Provider1TransformerService,
    Provider2TransformerService,
    TransformationService,
    JobSyncService,
  ],
})
export class AppModule {}