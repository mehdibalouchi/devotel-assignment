import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { JobOffersController } from './job-offers.controller';
import { JobOffersService } from './job-offers.service';
import { JobOffersQueryDto } from './dto/job-offers-query.dto';

describe('JobOffersController', () => {
  let controller: JobOffersController;
  let service: JobOffersService;

  const mockJobOffersService = {
    findJobs: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobOffersController],
      providers: [
        {
          provide: JobOffersService,
          useValue: mockJobOffersService,
        },
      ],
    }).compile();

    controller = module.get<JobOffersController>(JobOffersController);
    service = module.get<JobOffersService>(JobOffersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getJobOffers', () => {
    it('should return job offers with pagination metadata', async () => {
      const mockJobs = [
        {
          id: 'uuid-1',
          externalId: 'P1-123',
          providerId: 'provider1',
          title: 'Software Engineer',
          location: 'New York, NY',
          jobType: 'Full-time',
          salaryMin: 80000,
          salaryMax: 120000,
          currency: 'USD',
          company: {
            id: 'company-uuid-1',
            name: 'Tech Corp',
            website: null,
            industry: 'Technology',
          },
          skills: ['JavaScript', 'Node.js'],
          experience: null,
          remote: false,
          postedDate: new Date('2024-01-15T10:00:00.000Z'),
          createdAt: new Date('2024-01-15T11:00:00.000Z'),
          updatedAt: new Date('2024-01-15T11:00:00.000Z'),
        },
      ];

      mockJobOffersService.findJobs.mockResolvedValue({
        data: mockJobs,
        total: 50,
        page: 1,
        limit: 20,
      });

      const query: JobOffersQueryDto = {
        title: 'Software Engineer',
        page: 1,
        limit: 20,
      };

      const result = await controller.getJobOffers(query);

      expect(mockJobOffersService.findJobs).toHaveBeenCalledWith(
        { title: 'Software Engineer' },
        { page: 1, limit: 20 }
      );

      expect(result).toEqual({
        data: mockJobs,
        total: 50,
        page: 1,
        limit: 20,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: false,
      });
    });

    it('should handle empty results', async () => {
      mockJobOffersService.findJobs.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const result = await controller.getJobOffers({});

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it('should apply default pagination when not provided', async () => {
      mockJobOffersService.findJobs.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      await controller.getJobOffers({});

      expect(mockJobOffersService.findJobs).toHaveBeenCalledWith(
        {},
        { page: 1, limit: 20 }
      );
    });

    it('should filter by multiple criteria', async () => {
      mockJobOffersService.findJobs.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const query: JobOffersQueryDto = {
        title: 'Engineer',
        location: 'New York',
        minSalary: 80000,
        maxSalary: 150000,
        companyName: 'Tech',
        skills: ['JavaScript', 'React'],
      };

      await controller.getJobOffers(query);

      expect(mockJobOffersService.findJobs).toHaveBeenCalledWith(
        {
          title: 'Engineer',
          location: 'New York',
          minSalary: 80000,
          maxSalary: 150000,
          companyName: 'Tech',
          skills: ['JavaScript', 'React'],
        },
        { page: 1, limit: 20 }
      );
    });

    it('should calculate pagination metadata correctly', async () => {
      mockJobOffersService.findJobs.mockResolvedValue({
        data: [],
        total: 100,
        page: 3,
        limit: 10,
      });

      const query: JobOffersQueryDto = {
        page: 3,
        limit: 10,
      };

      const result = await controller.getJobOffers(query);

      expect(result).toEqual({
        data: [],
        total: 100,
        page: 3,
        limit: 10,
        totalPages: 10,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });

    it('should throw BadRequest when minSalary > maxSalary', async () => {
      const query: JobOffersQueryDto = {
        minSalary: 150000,
        maxSalary: 80000,
      };

      await expect(controller.getJobOffers(query)).rejects.toThrow(
        new HttpException(
          'minSalary cannot be greater than maxSalary',
          HttpStatus.BAD_REQUEST
        )
      );

      expect(mockJobOffersService.findJobs).not.toHaveBeenCalled();
    });

    it('should throw InternalServerError when service throws unexpected error', async () => {
      const databaseError = new Error('Database error');
      mockJobOffersService.findJobs.mockRejectedValue(databaseError);

      await expect(controller.getJobOffers({})).rejects.toThrow(
        new HttpException(
          databaseError,
          HttpStatus.INTERNAL_SERVER_ERROR
        )
      );
    });

    it('should re-throw HttpException from service', async () => {
      const httpError = new HttpException('Service error', HttpStatus.BAD_REQUEST);
      mockJobOffersService.findJobs.mockRejectedValue(httpError);

      await expect(controller.getJobOffers({})).rejects.toThrow(httpError);
    });
  });
});