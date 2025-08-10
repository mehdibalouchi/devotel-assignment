import { Test, TestingModule } from "@nestjs/testing";
import { Location } from "../../entities/location.entity";
import { LocationsRepository } from "./locations.repository";
import { LocationsService } from "./locations.service";

describe("LocationsService", () => {
  let service: LocationsService;
  let repository: LocationsRepository;

  const mockLocationsRepository = {
    parseLocationString: jest.fn(),
    findOrCreateLocation: jest.fn(),
    findByDisplayName: jest.fn(),
    findAll: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationsService,
        {
          provide: LocationsRepository,
          useValue: mockLocationsRepository,
        },
      ],
    }).compile();

    service = module.get<LocationsService>(LocationsService);
    repository = module.get<LocationsRepository>(LocationsRepository);

    jest.clearAllMocks();
  });

  describe("findOrCreateLocation", () => {
    it("should parse location string and create location", async () => {
      const locationString = "San Francisco, CA";
      const locationData = {
        displayName: "San Francisco, CA",
        cityName: "San Francisco",
        stateCode: "CA",
        remoteAllowed: false,
      };
      const expectedLocation: Location = {
        id: "location-uuid-1",
        displayName: "San Francisco, CA",
        cityId: "city-uuid-1",
        remoteAllowed: false,
        city: {
          id: "city-uuid-1",
          name: "San Francisco",
          stateId: "state-uuid-1",
          state: {
            id: "state-uuid-1",
            code: "CA",
            name: "California",
            country: "US",
            cities: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          locations: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockLocationsRepository.parseLocationString.mockResolvedValue(
        locationData
      );
      mockLocationsRepository.findOrCreateLocation.mockResolvedValue(
        expectedLocation
      );

      const result = await service.findOrCreateLocation(locationString);

      expect(mockLocationsRepository.parseLocationString).toHaveBeenCalledWith(
        locationString
      );
      expect(mockLocationsRepository.findOrCreateLocation).toHaveBeenCalledWith(
        locationData
      );
      expect(result).toEqual(expectedLocation);
    });

    it("should handle remote location strings", async () => {
      const locationString = "Austin, TX (Remote)";
      const locationData = {
        displayName: "Austin, TX (Remote)",
        cityName: "Austin",
        stateCode: "TX",
        remoteAllowed: true,
      };
      const expectedLocation: Location = {
        id: "location-uuid-2",
        displayName: "Austin, TX (Remote)",
        cityId: "city-uuid-2",
        remoteAllowed: true,
        city: {
          id: "city-uuid-2",
          name: "Austin",
          stateId: "state-uuid-2",
          state: {
            id: "state-uuid-2",
            code: "TX",
            name: "Texas",
            country: "US",
            cities: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          locations: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockLocationsRepository.parseLocationString.mockResolvedValue(
        locationData
      );
      mockLocationsRepository.findOrCreateLocation.mockResolvedValue(
        expectedLocation
      );

      const result = await service.findOrCreateLocation(locationString);

      expect(mockLocationsRepository.parseLocationString).toHaveBeenCalledWith(
        locationString
      );
      expect(mockLocationsRepository.findOrCreateLocation).toHaveBeenCalledWith(
        locationData
      );
      expect(result).toEqual(expectedLocation);
    });

    it("should handle malformed location strings gracefully", async () => {
      const locationString = "Invalid Format";
      const locationData = {
        displayName: "Invalid Format",
        cityName: "Invalid Format",
        stateCode: "XX",
        remoteAllowed: false,
      };
      const expectedLocation: Location = {
        id: "location-uuid-3",
        displayName: "Invalid Format",
        cityId: "city-uuid-3",
        remoteAllowed: false,
        city: {
          id: "city-uuid-3",
          name: "Invalid Format",
          stateId: "state-uuid-3",
          state: {
            id: "state-uuid-3",
            code: "XX",
            name: "XX",
            country: "US",
            cities: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          locations: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockLocationsRepository.parseLocationString.mockResolvedValue(
        locationData
      );
      mockLocationsRepository.findOrCreateLocation.mockResolvedValue(
        expectedLocation
      );

      const result = await service.findOrCreateLocation(locationString);

      expect(mockLocationsRepository.parseLocationString).toHaveBeenCalledWith(
        locationString
      );
      expect(mockLocationsRepository.findOrCreateLocation).toHaveBeenCalledWith(
        locationData
      );
      expect(result).toEqual(expectedLocation);
    });
  });

  describe("findByDisplayName", () => {
    it("should call repository.findByDisplayName with display name", async () => {
      const displayName = "New York, NY";
      const expectedLocation: Location = {
        id: "location-uuid-1",
        displayName: displayName,
        cityId: "city-uuid-1",
        remoteAllowed: false,
        city: {
          id: "city-uuid-1",
          name: "New York",
          stateId: "state-uuid-1",
          state: {
            id: "state-uuid-1",
            code: "NY",
            name: "New York",
            country: "US",
            cities: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          locations: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        jobOffers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockLocationsRepository.findByDisplayName.mockResolvedValue(
        expectedLocation
      );

      const result = await service.findByDisplayName(displayName);

      expect(mockLocationsRepository.findByDisplayName).toHaveBeenCalledWith(
        displayName
      );
      expect(result).toEqual(expectedLocation);
    });

    it("should return null when location is not found", async () => {
      const displayName = "Nonexistent, XX";

      mockLocationsRepository.findByDisplayName.mockResolvedValue(null);

      const result = await service.findByDisplayName(displayName);

      expect(mockLocationsRepository.findByDisplayName).toHaveBeenCalledWith(
        displayName
      );
      expect(result).toBeNull();
    });
  });

  describe("findAll", () => {
    it("should call repository.findAll and return all locations", async () => {
      const expectedLocations: Location[] = [
        {
          id: "location-uuid-1",
          displayName: "San Francisco, CA",
          cityId: "city-uuid-1",
          remoteAllowed: false,
          city: {
            id: "city-uuid-1",
            name: "San Francisco",
            stateId: "state-uuid-1",
            state: {
              id: "state-uuid-1",
              code: "CA",
              name: "California",
              country: "US",
              cities: [],
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            locations: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          jobOffers: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "location-uuid-2",
          displayName: "Austin, TX (Remote)",
          cityId: "city-uuid-2",
          remoteAllowed: true,
          city: {
            id: "city-uuid-2",
            name: "Austin",
            stateId: "state-uuid-2",
            state: {
              id: "state-uuid-2",
              code: "TX",
              name: "Texas",
              country: "US",
              cities: [],
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            locations: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          jobOffers: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockLocationsRepository.findAll.mockResolvedValue(expectedLocations);

      const result = await service.findAll();

      expect(mockLocationsRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedLocations);
    });

    it("should return empty array when no locations exist", async () => {
      mockLocationsRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(mockLocationsRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe("getLocationCount", () => {
    it("should call repository.count and return the count", async () => {
      const expectedCount = 25;

      mockLocationsRepository.count.mockResolvedValue(expectedCount);

      const result = await service.getLocationCount();

      expect(mockLocationsRepository.count).toHaveBeenCalled();
      expect(result).toBe(expectedCount);
    });

    it("should return 0 when no locations exist", async () => {
      mockLocationsRepository.count.mockResolvedValue(0);

      const result = await service.getLocationCount();

      expect(mockLocationsRepository.count).toHaveBeenCalled();
      expect(result).toBe(0);
    });
  });
});
