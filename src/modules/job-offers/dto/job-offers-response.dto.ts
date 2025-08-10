import { ApiProperty } from '@nestjs/swagger';

export class StateResponseDto {
  @ApiProperty({ example: 'uuid-state-1' })
  id: string;

  @ApiProperty({ example: 'CA' })
  code: string;

  @ApiProperty({ example: 'California' })
  name: string;
}

export class CityResponseDto {
  @ApiProperty({ example: 'uuid-city-1' })
  id: string;

  @ApiProperty({ example: 'San Francisco' })
  name: string;

  @ApiProperty({ type: StateResponseDto })
  state: StateResponseDto;
}

export class LocationResponseDto {
  @ApiProperty({ example: 'uuid-location-1' })
  id: string;

  @ApiProperty({ example: 'San Francisco, CA' })
  displayName: string;

  @ApiProperty({ type: CityResponseDto })
  city: CityResponseDto;

  @ApiProperty({ example: false })
  remoteAllowed: boolean;
}

export class CompanyResponseDto {
  @ApiProperty({ example: 'uuid-456' })
  id: string;

  @ApiProperty({ example: 'Tech Corp' })
  name: string;

  @ApiProperty({ example: 'https://techcorp.com', nullable: true })
  website: string | null;

  @ApiProperty({ example: 'Technology', nullable: true })
  industry: string | null;
}

export class JobOfferResponseDto {
  @ApiProperty({ example: 'uuid-123' })
  id: string;

  @ApiProperty({ example: 'P1-123' })
  externalId: string;

  @ApiProperty({ example: 'provider1' })
  providerId: string;

  @ApiProperty({ example: 'Software Engineer' })
  title: string;

  @ApiProperty({ type: LocationResponseDto })
  location: LocationResponseDto;

  @ApiProperty({ example: 'Full-time', nullable: true })
  jobType: string | null;

  @ApiProperty({ example: 80000, nullable: true })
  salaryMin: number | null;

  @ApiProperty({ example: 120000, nullable: true })
  salaryMax: number | null;

  @ApiProperty({ example: 'USD' })
  currency: string;

  @ApiProperty({ type: CompanyResponseDto })
  company: CompanyResponseDto;

  @ApiProperty({ example: ['JavaScript', 'Node.js'] })
  skills: string[];

  @ApiProperty({ example: '3+ years', nullable: true })
  experience: string | null;

  @ApiProperty({ example: false })
  remote: boolean;

  @ApiProperty({ example: '2024-01-15T10:00:00.000Z' })
  postedDate: Date;

  @ApiProperty({ example: '2024-01-15T11:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T11:00:00.000Z' })
  updatedAt: Date;
}

export class JobOffersResponseDto {
  @ApiProperty({ type: [JobOfferResponseDto] })
  data: JobOfferResponseDto[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 5 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNextPage: boolean;

  @ApiProperty({ example: false })
  hasPreviousPage: boolean;
}