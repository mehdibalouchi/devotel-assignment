import { ConfigService } from "@nestjs/config";
import { SchedulerRegistry } from "@nestjs/schedule";
import { Test, TestingModule } from "@nestjs/testing";
import {
  Provider1Job,
  Provider2Job,
  UnifiedJob,
} from "../../interfaces/job-provider.interface";
import { JobOffersService } from "../../modules/job-offers/job-offers.service";
import { JobProviderClientService } from "../api-client/job-provider-client.service";
import { TransformationService } from "../transformation/transformation.service";
import { JobSyncService } from "./job-sync.service";

describe("JobSyncService", () => {
  let service: JobSyncService;
  let jobProviderClient: JobProviderClientService;
  let transformationService: TransformationService;
  let jobOffersService: JobOffersService;

  const mockJobProviderClient = {
    fetchAllJobs: jest.fn(),
  };

  const mockTransformationService = {
    transformProvider1Jobs: jest.fn(),
    transformProvider2Jobs: jest.fn(),
  };

  const mockJobOffersService = {
    saveJobs: jest.fn(),
    getJobCount: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockSchedulerRegistry = {
    addCronJob: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobSyncService,
        {
          provide: JobProviderClientService,
          useValue: mockJobProviderClient,
        },
        {
          provide: TransformationService,
          useValue: mockTransformationService,
        },
        {
          provide: JobOffersService,
          useValue: mockJobOffersService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: SchedulerRegistry,
          useValue: mockSchedulerRegistry,
        },
      ],
    }).compile();

    service = module.get<JobSyncService>(JobSyncService);
    jobProviderClient = module.get<JobProviderClientService>(
      JobProviderClientService
    );
    transformationService = module.get<TransformationService>(
      TransformationService
    );
    jobOffersService = module.get<JobOffersService>(JobOffersService);

    mockConfigService.get.mockReturnValue("0 */2 * * *");
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("syncJobs", () => {
    it("should sync jobs successfully", async () => {
      const provider1Jobs: Provider1Job[] = [
        {
          jobId: "P1-123",
          title: "Software Engineer",
          details: { location: "NYC", type: "Full-time", salaryRange: "$100k" },
          company: { name: "Tech Corp", industry: "Tech" },
          skills: ["JavaScript"],
          postedDate: "2024-01-01",
        },
      ];

      const provider2Jobs: Provider2Job[] = [
        {
          jobId: "job-456",
          position: "Developer",
          location: { city: "SF", state: "CA", remote: true },
          compensation: { min: 90000, max: 130000, currency: "USD" },
          employer: { companyName: "Big Tech", website: "https://bigtech.com" },
          requirements: { experience: 3, technologies: ["React"] },
          datePosted: "2024-01-02",
        },
      ];

      const unifiedJobs: UnifiedJob[] = [
        {
          externalId: "P1-123",
          providerId: "provider1",
          title: "Software Engineer",
          location: "NYC",
          jobType: "Full-time",
          salaryMin: 100000,
          salaryMax: 100000,
          currency: "USD",
          company: {
            name: "Tech Corp",
            website: null,
            industry: "Tech",
          },
          skills: ["JavaScript"],
          experience: null,
          remote: false,
          postedDate: new Date("2024-01-01"),
        },
      ];

      mockJobProviderClient.fetchAllJobs.mockResolvedValue({
        provider1Jobs,
        provider2Jobs,
      });
      mockTransformationService.transformProvider1Jobs.mockReturnValue([
        unifiedJobs[0],
      ]);
      mockTransformationService.transformProvider2Jobs.mockReturnValue([]);
      mockJobOffersService.saveJobs.mockResolvedValue([
        { ...unifiedJobs[0], id: "uuid-1" },
      ]);
      mockJobOffersService.getJobCount.mockResolvedValue(1);

      await service.syncJobs();

      expect(mockJobProviderClient.fetchAllJobs).toHaveBeenCalled();
      expect(
        mockTransformationService.transformProvider1Jobs
      ).toHaveBeenCalledWith(provider1Jobs);
      expect(
        mockTransformationService.transformProvider2Jobs
      ).toHaveBeenCalledWith(provider2Jobs);
      expect(mockJobOffersService.saveJobs).toHaveBeenCalledWith([
        unifiedJobs[0],
      ]);
      expect(mockJobOffersService.getJobCount).toHaveBeenCalled();
    });

    it("should handle empty job results", async () => {
      mockJobProviderClient.fetchAllJobs.mockResolvedValue({
        provider1Jobs: [],
        provider2Jobs: [],
      });
      mockTransformationService.transformProvider1Jobs.mockReturnValue([]);
      mockTransformationService.transformProvider2Jobs.mockReturnValue([]);

      await service.syncJobs();

      expect(mockJobOffersService.saveJobs).not.toHaveBeenCalled();
    });

    it("should handle errors gracefully", async () => {
      mockJobProviderClient.fetchAllJobs.mockRejectedValue(
        new Error("API Error")
      );

      await expect(service.syncJobs()).resolves.not.toThrow();
    });

    it("should prevent concurrent execution", async () => {
      mockJobProviderClient.fetchAllJobs.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () => resolve({ provider1Jobs: [], provider2Jobs: [] }),
              100
            )
          )
      );
      mockTransformationService.transformProvider1Jobs.mockReturnValue([]);
      mockTransformationService.transformProvider2Jobs.mockReturnValue([]);

      const firstSync = service.syncJobs();

      await service.syncJobs();

      await firstSync;

      expect(mockJobProviderClient.fetchAllJobs).toHaveBeenCalledTimes(1);
    });
  });

  describe("manualSync", () => {
    it("should perform manual sync successfully", async () => {
      mockJobProviderClient.fetchAllJobs.mockResolvedValue({
        provider1Jobs: [],
        provider2Jobs: [],
      });
      mockTransformationService.transformProvider1Jobs.mockReturnValue([]);
      mockTransformationService.transformProvider2Jobs.mockReturnValue([]);
      mockJobOffersService.getJobCount.mockResolvedValue(42);

      const result = await service.manualSync();

      expect(result).toEqual({
        success: true,
        message: "Manual job sync completed successfully",
        jobsProcessed: 42,
      });
    });

    it("should return error when sync fails", async () => {
      mockJobProviderClient.fetchAllJobs.mockReset();
      mockTransformationService.transformProvider1Jobs.mockReset();
      mockTransformationService.transformProvider2Jobs.mockReset();
      mockJobOffersService.saveJobs.mockReset();
      mockJobOffersService.getJobCount.mockReset();

      mockJobProviderClient.fetchAllJobs.mockRejectedValue(
        new Error("API Error")
      );

      const result = await service.manualSync();

      expect(result).toEqual({
        success: false,
        message: "Manual job sync failed: API Error",
      });
    });
  });

  describe("isJobSyncRunning", () => {
    it("should return false initially", () => {
      expect(service.isJobSyncRunning()).toBe(false);
    });
  });
});
