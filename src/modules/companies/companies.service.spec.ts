import { Test, TestingModule } from "@nestjs/testing";
import { Company } from "../../entities/company.entity";
import { CompaniesRepository, CompanyData } from "./companies.repository";
import { CompaniesService } from "./companies.service";

describe("CompaniesService", () => {
  let service: CompaniesService;
  let repository: CompaniesRepository;

  const mockCompaniesRepository = {
    findOrCreateByName: jest.fn(),
    findByName: jest.fn(),
    findAll: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompaniesService,
        {
          provide: CompaniesRepository,
          useValue: mockCompaniesRepository,
        },
      ],
    }).compile();

    service = module.get<CompaniesService>(CompaniesService);
    repository = module.get<CompaniesRepository>(CompaniesRepository);

    jest.clearAllMocks();
  });

  describe("findOrCreateCompany", () => {
    it("should call repository.findOrCreateByName with company data", async () => {
      const companyData: CompanyData = {
        name: "Tech Corp",
        website: "https://techcorp.com",
        industry: "Technology",
      };

      const expectedCompany: Company = {
        id: "company-uuid-1",
        name: "Tech Corp",
        website: "https://techcorp.com",
        industry: "Technology",
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCompaniesRepository.findOrCreateByName.mockResolvedValue(
        expectedCompany
      );

      const result = await service.findOrCreateCompany(companyData);

      expect(mockCompaniesRepository.findOrCreateByName).toHaveBeenCalledWith(
        companyData
      );
      expect(result).toEqual(expectedCompany);
    });

    it("should handle company data with minimal information", async () => {
      const companyData: CompanyData = {
        name: "Minimal Corp",
      };

      const expectedCompany: Company = {
        id: "company-uuid-2",
        name: "Minimal Corp",
        website: null,
        industry: null,
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCompaniesRepository.findOrCreateByName.mockResolvedValue(
        expectedCompany
      );

      const result = await service.findOrCreateCompany(companyData);

      expect(mockCompaniesRepository.findOrCreateByName).toHaveBeenCalledWith(
        companyData
      );
      expect(result).toEqual(expectedCompany);
    });

    it("should handle repository errors gracefully", async () => {
      const companyData: CompanyData = {
        name: "Error Corp",
      };

      const error = new Error("Database connection failed");
      mockCompaniesRepository.findOrCreateByName.mockRejectedValue(error);

      await expect(service.findOrCreateCompany(companyData)).rejects.toThrow(
        error
      );
      expect(mockCompaniesRepository.findOrCreateByName).toHaveBeenCalledWith(
        companyData
      );
    });
  });

  describe("findByName", () => {
    it("should call repository.findByName with company name", async () => {
      const companyName = "Tech Corp";
      const expectedCompany: Company = {
        id: "company-uuid-1",
        name: companyName,
        website: "https://techcorp.com",
        industry: "Technology",
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCompaniesRepository.findByName.mockResolvedValue(expectedCompany);

      const result = await service.findByName(companyName);

      expect(mockCompaniesRepository.findByName).toHaveBeenCalledWith(
        companyName
      );
      expect(result).toEqual(expectedCompany);
    });

    it("should return null when company is not found", async () => {
      const companyName = "Nonexistent Corp";

      mockCompaniesRepository.findByName.mockResolvedValue(null);

      const result = await service.findByName(companyName);

      expect(mockCompaniesRepository.findByName).toHaveBeenCalledWith(
        companyName
      );
      expect(result).toBeNull();
    });
  });

  describe("findAll", () => {
    it("should call repository.findAll and return all companies", async () => {
      const expectedCompanies: Company[] = [
        {
          id: "company-uuid-1",
          name: "Tech Corp",
          website: "https://techcorp.com",
          industry: "Technology",
          jobOffers: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "company-uuid-2",
          name: "Software Inc",
          website: null,
          industry: "Software",
          jobOffers: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockCompaniesRepository.findAll.mockResolvedValue(expectedCompanies);

      const result = await service.findAll();

      expect(mockCompaniesRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedCompanies);
    });

    it("should return empty array when no companies exist", async () => {
      mockCompaniesRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(mockCompaniesRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe("getCompanyCount", () => {
    it("should call repository.count and return the count", async () => {
      const expectedCount = 42;

      mockCompaniesRepository.count.mockResolvedValue(expectedCount);

      const result = await service.getCompanyCount();

      expect(mockCompaniesRepository.count).toHaveBeenCalled();
      expect(result).toBe(expectedCount);
    });

    it("should return 0 when no companies exist", async () => {
      mockCompaniesRepository.count.mockResolvedValue(0);

      const result = await service.getCompanyCount();

      expect(mockCompaniesRepository.count).toHaveBeenCalled();
      expect(result).toBe(0);
    });

    it("should handle repository errors gracefully", async () => {
      const error = new Error("Count query failed");
      mockCompaniesRepository.count.mockRejectedValue(error);

      await expect(service.getCompanyCount()).rejects.toThrow(error);
      expect(mockCompaniesRepository.count).toHaveBeenCalled();
    });
  });
});
