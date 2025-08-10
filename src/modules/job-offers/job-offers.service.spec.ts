import { Test, TestingModule } from '@nestjs/testing';
import { JobOffersService } from './job-offers.service';
import { JobOffersRepository } from './job-offers.repository';
import { UnifiedJob } from '../../interfaces/job-provider.interface';

describe('JobOffersService', () => {
  let service: JobOffersService;
  let repository: JobOffersRepository;

  const mockRepository = {
    upsertJobs: jest.fn(),
    findWithFilters: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobOffersService,
        {
          provide: JobOffersRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<JobOffersService>(JobOffersService);
    repository = module.get<JobOffersRepository>(JobOffersRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('saveJobs', () => {
    it('should save jobs successfully', async () => {
      const jobs: UnifiedJob[] = [
        {
          externalId: 'job-1',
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
          postedDate: new Date(),
        },
      ];

      const savedJobs = [{ ...jobs[0], id: 'uuid-1', createdAt: new Date(), updatedAt: new Date() }];
      mockRepository.upsertJobs.mockResolvedValue(savedJobs);

      const result = await service.saveJobs(jobs);

      expect(mockRepository.upsertJobs).toHaveBeenCalledWith(jobs);
      expect(result).toEqual(savedJobs);
    });
  });

  describe('findJobs', () => {
    it('should find jobs with filters and pagination', async () => {
      const mockData = [
        { id: 'uuid-1', title: 'Software Engineer', location: 'New York, NY' },
      ];
      
      mockRepository.findWithFilters.mockResolvedValue({
        data: mockData,
        total: 1,
      });

      const filters = { title: 'Software Engineer' };
      const pagination = { page: 1, limit: 20 };

      const result = await service.findJobs(filters, pagination);

      expect(mockRepository.findWithFilters).toHaveBeenCalledWith(filters, pagination);
      expect(result).toEqual({
        data: mockData,
        total: 1,
        page: 1,
        limit: 20,
      });
    });

    it('should use default pagination when not provided', async () => {
      mockRepository.findWithFilters.mockResolvedValue({
        data: [],
        total: 0,
      });

      const result = await service.findJobs();

      expect(mockRepository.findWithFilters).toHaveBeenCalledWith({}, {});
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
    });
  });

  describe('getJobCount', () => {
    it('should return job count', async () => {
      mockRepository.count.mockResolvedValue(42);

      const result = await service.getJobCount();

      expect(mockRepository.count).toHaveBeenCalled();
      expect(result).toBe(42);
    });
  });
});