import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JobProviderClientService } from './job-provider-client.service';
import { HttpClientService } from './http-client.service';

describe('JobProviderClientService', () => {
  let service: JobProviderClientService;
  let httpClient: HttpClientService;
  let configService: ConfigService;

  const mockHttpClient = {
    retryableGet: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobProviderClientService,
        {
          provide: HttpClientService,
          useValue: mockHttpClient,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<JobProviderClientService>(JobProviderClientService);
    httpClient = module.get<HttpClientService>(HttpClientService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchProvider1Jobs', () => {
    it('should fetch Provider 1 jobs successfully', async () => {
      const mockResponse = {
        requestId: 'req-123',
        timestamp: '2024-01-01T00:00:00Z',
        jobs: [
          {
            jobId: 'P1-123',
            title: 'Software Engineer',
            details: {
              location: 'New York, NY',
              type: 'Full-time',
              salaryRange: '$80,000 - $120,000',
            },
            company: {
              name: 'Tech Corp',
              industry: 'Technology',
            },
            skills: ['JavaScript', 'Node.js'],
            postedDate: '2024-01-15T10:00:00Z',
          },
        ],
      };

      mockConfigService.get.mockReturnValue('https://api.provider1.com/jobs');
      mockHttpClient.retryableGet.mockResolvedValue(mockResponse);

      const result = await service.fetchProvider1Jobs();

      expect(mockConfigService.get).toHaveBeenCalledWith('PROVIDER1_API_URL');
      expect(mockHttpClient.retryableGet).toHaveBeenCalledWith('https://api.provider1.com/jobs');
      expect(result).toEqual(mockResponse.jobs);
    });

    it('should throw error when URL is not configured', async () => {
      mockConfigService.get.mockReturnValue(undefined);

      await expect(service.fetchProvider1Jobs()).rejects.toThrow(
        'PROVIDER1_API_URL is not configured'
      );
    });

    it('should throw error when API call fails', async () => {
      mockConfigService.get.mockReturnValue('https://api.provider1.com/jobs');
      mockHttpClient.retryableGet.mockRejectedValue(new Error('Network error'));

      await expect(service.fetchProvider1Jobs()).rejects.toThrow(
        'Provider 1 API error: Network error'
      );
    });
  });

  describe('fetchProvider2Jobs', () => {
    it('should fetch Provider 2 jobs successfully', async () => {
      const mockResponse = {
        status: 'success',
        data: {
          jobsList: {
            'job-456': {
              position: 'Frontend Developer',
              location: {
                city: 'San Francisco',
                state: 'CA',
                remote: false,
              },
              compensation: {
                min: 90000,
                max: 130000,
                currency: 'USD',
              },
              employer: {
                companyName: 'Big Tech',
                website: 'https://bigtech.com',
              },
              requirements: {
                experience: 3,
                technologies: ['React', 'TypeScript'],
              },
              datePosted: '2024-01-18T08:00:00Z',
            },
          },
        },
      };

      const expectedResult = [
        {
          jobId: 'job-456',
          position: 'Frontend Developer',
          location: {
            city: 'San Francisco',
            state: 'CA',
            remote: false,
          },
          compensation: {
            min: 90000,
            max: 130000,
            currency: 'USD',
          },
          employer: {
            companyName: 'Big Tech',
            website: 'https://bigtech.com',
          },
          requirements: {
            experience: 3,
            technologies: ['React', 'TypeScript'],
          },
          datePosted: '2024-01-18T08:00:00Z',
        },
      ];

      mockConfigService.get.mockReturnValue('https://api.provider2.com/jobs');
      mockHttpClient.retryableGet.mockResolvedValue(mockResponse);

      const result = await service.fetchProvider2Jobs();

      expect(mockConfigService.get).toHaveBeenCalledWith('PROVIDER2_API_URL');
      expect(mockHttpClient.retryableGet).toHaveBeenCalledWith('https://api.provider2.com/jobs');
      expect(result).toEqual(expectedResult);
    });
  });

  describe('fetchAllJobs', () => {
    it('should fetch jobs from both providers successfully', async () => {
      const provider1Jobs = [{ jobId: 'P1-123', title: 'Engineer' }];
      const provider2Jobs = [{ jobId: 'job-456', position: 'Developer' }];

      jest.spyOn(service, 'fetchProvider1Jobs').mockResolvedValue(provider1Jobs as any);
      jest.spyOn(service, 'fetchProvider2Jobs').mockResolvedValue(provider2Jobs as any);

      const result = await service.fetchAllJobs();

      expect(result).toEqual({
        provider1Jobs,
        provider2Jobs,
      });
    });

    it('should handle partial failures gracefully', async () => {
      const provider2Jobs = [{ jobId: 'job-456', position: 'Developer' }];

      jest.spyOn(service, 'fetchProvider1Jobs').mockRejectedValue(new Error('Provider 1 error'));
      jest.spyOn(service, 'fetchProvider2Jobs').mockResolvedValue(provider2Jobs as any);

      const result = await service.fetchAllJobs();

      expect(result).toEqual({
        provider1Jobs: [],
        provider2Jobs,
      });
    });
  });
});