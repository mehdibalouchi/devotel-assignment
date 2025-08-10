import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { JobOffersRepository } from './job-offers.repository';
import { JobOffer } from '../../entities/job-offer.entity';
import { UnifiedJob } from '../../interfaces/job-provider.interface';
import { CompaniesService } from '../companies/companies.service';
import { LocationsService } from '../locations/locations.service';

describe('JobOffersRepository', () => {
  let repository: JobOffersRepository;
  let typeormRepository: Repository<JobOffer>;

  const mockQueryBuilder = {
    andWhere: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  const mockTypeormRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockCompaniesService = {
    findOrCreateCompany: jest.fn(),
  };

  const mockLocationsService = {
    findOrCreateLocation: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobOffersRepository,
        {
          provide: getRepositoryToken(JobOffer),
          useValue: mockTypeormRepository,
        },
        {
          provide: CompaniesService,
          useValue: mockCompaniesService,
        },
        {
          provide: LocationsService,
          useValue: mockLocationsService,
        },
      ],
    }).compile();

    repository = module.get<JobOffersRepository>(JobOffersRepository);
    typeormRepository = module.get<Repository<JobOffer>>(getRepositoryToken(JobOffer));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('upsertJobs', () => {
    it('should create and save job entities', async () => {
      const unifiedJobs: UnifiedJob[] = [
        {
          externalId: 'P1-123',
          providerId: 'provider1',
          title: 'Software Engineer',
          location: 'New York, NY',
          jobType: 'Full-time',
          salaryMin: 80000,
          salaryMax: 120000,
          currency: 'USD',
          company: {
            name: 'Tech Corp',
            website: null,
            industry: 'Technology',
          },
          skills: ['JavaScript', 'Node.js'],
          experience: null,
          remote: false,
          postedDate: new Date('2024-01-15'),
        },
      ];

      const mockCompany = { id: 'company-uuid-1', name: 'Tech Corp', website: null, industry: 'Technology' };
      const mockLocation = { id: 'location-uuid-1', displayName: 'New York, NY', remoteAllowed: false };
      const mockJobOffer = {
        externalId: 'P1-123',
        providerId: 'provider1',
        title: 'Software Engineer',
        locationId: mockLocation.id,
        jobType: 'Full-time',
        salaryMin: 80000,
        salaryMax: 120000,
        currency: 'USD',
        companyId: mockCompany.id,
        skills: ['JavaScript', 'Node.js'],
        experience: null,
        remote: false,
        postedDate: new Date('2024-01-15'),
      };
      const mockSavedEntities = [{ ...mockJobOffer, id: 'uuid-1', createdAt: new Date(), updatedAt: new Date() }];

      mockCompaniesService.findOrCreateCompany.mockResolvedValue(mockCompany);
      mockLocationsService.findOrCreateLocation.mockResolvedValue(mockLocation);
      mockTypeormRepository.create.mockReturnValue(mockJobOffer);
      mockTypeormRepository.save.mockResolvedValue(mockSavedEntities);

      const result = await repository.upsertJobs(unifiedJobs);

      expect(mockCompaniesService.findOrCreateCompany).toHaveBeenCalledWith(unifiedJobs[0].company);
      expect(mockLocationsService.findOrCreateLocation).toHaveBeenCalledWith(unifiedJobs[0].location);
      expect(mockTypeormRepository.create).toHaveBeenCalledWith(mockJobOffer);
      expect(mockTypeormRepository.save).toHaveBeenCalledWith([mockJobOffer], { chunk: 100 });
      expect(result).toEqual(mockSavedEntities);
    });

    it('should handle empty job array', async () => {
      mockTypeormRepository.save.mockResolvedValue([]);

      const result = await repository.upsertJobs([]);

      expect(mockTypeormRepository.save).toHaveBeenCalledWith([], { chunk: 100 });
      expect(result).toEqual([]);
    });
  });

  describe('findWithFilters', () => {
    beforeEach(() => {
      mockTypeormRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
    });

    it('should apply title filter', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await repository.findWithFilters({ title: 'Engineer' });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('job.title ILIKE :title', {
        title: '%Engineer%',
      });
    });

    it('should apply location filter', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await repository.findWithFilters({ location: 'New York' });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('location.displayName ILIKE :location', {
        location: '%New York%',
      });
    });

    it('should apply salary filters', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await repository.findWithFilters({ minSalary: 80000, maxSalary: 120000 });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('job.salaryMin >= :minSalary', {
        minSalary: 80000,
      });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('job.salaryMax <= :maxSalary', {
        maxSalary: 120000,
      });
    });

    it('should apply skills filter', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await repository.findWithFilters({ skills: ['JavaScript', 'React'] });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('job.skills && :skills', {
        skills: ['JavaScript', 'React'],
      });
    });

    it('should apply pagination', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await repository.findWithFilters({}, { page: 2, limit: 10 });

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(10);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
    });

    it('should return data and total count', async () => {
      const mockData = [{ id: 'uuid-1', title: 'Engineer' }] as JobOffer[];
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockData, 1]);

      const result = await repository.findWithFilters();

      expect(result).toEqual({
        data: mockData,
        total: 1,
      });
    });
  });

  describe('findByExternalIdAndProvider', () => {
    it('should find job by external ID and provider', async () => {
      const mockJob = { id: 'uuid-1', externalId: 'P1-123', providerId: 'provider1' } as JobOffer;
      mockTypeormRepository.findOne.mockResolvedValue(mockJob);

      const result = await repository.findByExternalIdAndProvider('P1-123', 'provider1');

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { externalId: 'P1-123', providerId: 'provider1' },
      });
      expect(result).toEqual(mockJob);
    });

    it('should return null when job not found', async () => {
      mockTypeormRepository.findOne.mockResolvedValue(null);

      const result = await repository.findByExternalIdAndProvider('nonexistent', 'provider1');

      expect(result).toBeNull();
    });
  });

  describe('count', () => {
    it('should return total job count', async () => {
      mockTypeormRepository.count.mockResolvedValue(42);

      const result = await repository.count();

      expect(mockTypeormRepository.count).toHaveBeenCalled();
      expect(result).toBe(42);
    });
  });
});