import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../entities/company.entity";
import { CompaniesRepository, CompanyData } from "./companies.repository";

describe("CompaniesRepository", () => {
  let repository: CompaniesRepository;
  let typeormRepository: Repository<Company>;

  const mockTypeormRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompaniesRepository,
        {
          provide: getRepositoryToken(Company),
          useValue: mockTypeormRepository,
        },
      ],
    }).compile();

    repository = module.get<CompaniesRepository>(CompaniesRepository);
    typeormRepository = module.get<Repository<Company>>(
      getRepositoryToken(Company)
    );

    jest.clearAllMocks();
  });

  describe("findOrCreateByName", () => {
    it("should return existing company if found", async () => {
      const companyData: CompanyData = {
        name: "Tech Corp",
        website: "https://techcorp.com",
        industry: "Technology",
      };

      const existingCompany = {
        id: "company-uuid-1",
        name: "Tech Corp",
        website: "https://oldwebsite.com",
        industry: "Technology",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTypeormRepository.findOne.mockResolvedValue(existingCompany);

      const result = await repository.findOrCreateByName(companyData);

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { name: companyData.name },
      });
      expect(result).toEqual(existingCompany);
    });

    it("should update existing company with more complete information", async () => {
      const companyData: CompanyData = {
        name: "Tech Corp",
        website: "https://techcorp.com",
        industry: "Technology",
      };

      const existingCompany = {
        id: "company-uuid-1",
        name: "Tech Corp",
        website: null,
        industry: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedCompany = {
        ...existingCompany,
        website: "https://techcorp.com",
        industry: "Technology",
      };

      mockTypeormRepository.findOne.mockResolvedValue(existingCompany);
      mockTypeormRepository.save.mockResolvedValue(updatedCompany);

      const result = await repository.findOrCreateByName(companyData);

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { name: companyData.name },
      });
      expect(mockTypeormRepository.save).toHaveBeenCalledWith(updatedCompany);
      expect(result).toEqual(updatedCompany);
    });

    it("should not update existing company if no new information", async () => {
      const companyData: CompanyData = {
        name: "Tech Corp",
        website: null,
        industry: null,
      };

      const existingCompany = {
        id: "company-uuid-1",
        name: "Tech Corp",
        website: "https://techcorp.com",
        industry: "Technology",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTypeormRepository.findOne.mockResolvedValue(existingCompany);

      const result = await repository.findOrCreateByName(companyData);

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { name: companyData.name },
      });
      expect(mockTypeormRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual(existingCompany);
    });

    it("should create new company if not found", async () => {
      const companyData: CompanyData = {
        name: "New Tech Corp",
        website: "https://newtechcorp.com",
        industry: "Software",
      };

      const newCompany = {
        id: "company-uuid-2",
        name: "New Tech Corp",
        website: "https://newtechcorp.com",
        industry: "Software",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTypeormRepository.findOne.mockResolvedValue(null);
      mockTypeormRepository.create.mockReturnValue(newCompany);
      mockTypeormRepository.save.mockResolvedValue(newCompany);

      const result = await repository.findOrCreateByName(companyData);

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { name: companyData.name },
      });
      expect(mockTypeormRepository.create).toHaveBeenCalledWith({
        name: companyData.name,
        website: companyData.website,
        industry: companyData.industry,
      });
      expect(mockTypeormRepository.save).toHaveBeenCalledWith(newCompany);
      expect(result).toEqual(newCompany);
    });

    it("should create new company with null values for missing data", async () => {
      const companyData: CompanyData = {
        name: "Minimal Corp",
      };

      const newCompany = {
        id: "company-uuid-3",
        name: "Minimal Corp",
        website: null,
        industry: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTypeormRepository.findOne.mockResolvedValue(null);
      mockTypeormRepository.create.mockReturnValue(newCompany);
      mockTypeormRepository.save.mockResolvedValue(newCompany);

      const result = await repository.findOrCreateByName(companyData);

      expect(mockTypeormRepository.create).toHaveBeenCalledWith({
        name: companyData.name,
        website: null,
        industry: null,
      });
      expect(result).toEqual(newCompany);
    });
  });

  describe("findByName", () => {
    it("should return company if found", async () => {
      const companyName = "Tech Corp";
      const company = {
        id: "company-uuid-1",
        name: companyName,
        website: "https://techcorp.com",
        industry: "Technology",
      };

      mockTypeormRepository.findOne.mockResolvedValue(company);

      const result = await repository.findByName(companyName);

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { name: companyName },
      });
      expect(result).toEqual(company);
    });

    it("should return null if company not found", async () => {
      const companyName = "Nonexistent Corp";

      mockTypeormRepository.findOne.mockResolvedValue(null);

      const result = await repository.findByName(companyName);

      expect(mockTypeormRepository.findOne).toHaveBeenCalledWith({
        where: { name: companyName },
      });
      expect(result).toBeNull();
    });
  });

  describe("findAll", () => {
    it("should return all companies with job offers", async () => {
      const companies = [
        {
          id: "company-uuid-1",
          name: "Tech Corp",
          website: "https://techcorp.com",
          industry: "Technology",
          jobOffers: [],
        },
        {
          id: "company-uuid-2",
          name: "Software Inc",
          website: null,
          industry: "Software",
          jobOffers: [],
        },
      ];

      mockTypeormRepository.find.mockResolvedValue(companies);

      const result = await repository.findAll();

      expect(mockTypeormRepository.find).toHaveBeenCalledWith({
        relations: ["jobOffers"],
      });
      expect(result).toEqual(companies);
    });
  });

  describe("count", () => {
    it("should return total count of companies", async () => {
      const expectedCount = 5;

      mockTypeormRepository.count.mockResolvedValue(expectedCount);

      const result = await repository.count();

      expect(mockTypeormRepository.count).toHaveBeenCalled();
      expect(result).toBe(expectedCount);
    });
  });
});
