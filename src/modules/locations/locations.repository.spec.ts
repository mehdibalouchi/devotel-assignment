import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { City } from "../../entities/city.entity";
import { Location } from "../../entities/location.entity";
import { State } from "../../entities/state.entity";
import { LocationData, LocationsRepository } from "./locations.repository";

describe("LocationsRepository", () => {
  let repository: LocationsRepository;
  let locationRepository: Repository<Location>;
  let cityRepository: Repository<City>;
  let stateRepository: Repository<State>;

  const mockLocationRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
  };

  const mockCityRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockStateRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationsRepository,
        {
          provide: getRepositoryToken(Location),
          useValue: mockLocationRepository,
        },
        {
          provide: getRepositoryToken(City),
          useValue: mockCityRepository,
        },
        {
          provide: getRepositoryToken(State),
          useValue: mockStateRepository,
        },
      ],
    }).compile();

    repository = module.get<LocationsRepository>(LocationsRepository);
    locationRepository = module.get<Repository<Location>>(
      getRepositoryToken(Location)
    );
    cityRepository = module.get<Repository<City>>(getRepositoryToken(City));
    stateRepository = module.get<Repository<State>>(getRepositoryToken(State));

    jest.clearAllMocks();
  });

  describe("findOrCreateLocation", () => {
    it("should return existing location if found", async () => {
      const locationData: LocationData = {
        displayName: "San Francisco, CA",
        cityName: "San Francisco",
        stateCode: "CA",
        remoteAllowed: false,
      };

      const existingLocation = {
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
          },
        },
      };

      mockLocationRepository.findOne.mockResolvedValue(existingLocation);

      const result = await repository.findOrCreateLocation(locationData);

      expect(mockLocationRepository.findOne).toHaveBeenCalledWith({
        where: { displayName: locationData.displayName },
        relations: ["city", "city.state"],
      });
      expect(result).toEqual(existingLocation);
    });

    it("should create new location with existing state and city", async () => {
      const locationData: LocationData = {
        displayName: "San Francisco, CA",
        cityName: "San Francisco",
        stateCode: "CA",
        remoteAllowed: false,
      };

      const existingState = {
        id: "state-uuid-1",
        code: "CA",
        name: "California",
      };

      const existingCity = {
        id: "city-uuid-1",
        name: "San Francisco",
        stateId: "state-uuid-1",
        state: existingState,
      };

      const newLocation = {
        id: "location-uuid-1",
        displayName: "San Francisco, CA",
        cityId: "city-uuid-1",
        remoteAllowed: false,
      };

      mockLocationRepository.findOne.mockResolvedValue(null);
      mockStateRepository.findOne.mockResolvedValue(existingState);
      mockCityRepository.findOne.mockResolvedValue(existingCity);
      mockLocationRepository.create.mockReturnValue(newLocation);
      mockLocationRepository.save.mockResolvedValue(newLocation);

      const result = await repository.findOrCreateLocation(locationData);

      expect(mockStateRepository.findOne).toHaveBeenCalledWith({
        where: { code: "CA" },
      });
      expect(mockCityRepository.findOne).toHaveBeenCalledWith({
        where: { name: "San Francisco", stateId: existingState.id },
        relations: ["state"],
      });
      expect(mockLocationRepository.create).toHaveBeenCalledWith({
        displayName: "San Francisco, CA",
        cityId: existingCity.id,
        remoteAllowed: false,
      });
      expect(result).toEqual({ ...newLocation, city: existingCity });
    });

    it("should create new state, city, and location when none exist", async () => {
      const locationData: LocationData = {
        displayName: "Austin, TX",
        cityName: "Austin",
        stateCode: "TX",
        remoteAllowed: false,
      };

      const newState = {
        id: "state-uuid-1",
        code: "TX",
        name: "Texas",
      };

      const newCity = {
        id: "city-uuid-1",
        name: "Austin",
        stateId: "state-uuid-1",
      };

      const newLocation = {
        id: "location-uuid-1",
        displayName: "Austin, TX",
        cityId: "city-uuid-1",
        remoteAllowed: false,
      };

      mockLocationRepository.findOne.mockResolvedValue(null);
      mockStateRepository.findOne.mockResolvedValue(null);
      mockCityRepository.findOne.mockResolvedValue(null);

      mockStateRepository.create.mockReturnValue(newState);
      mockStateRepository.save.mockResolvedValue(newState);
      mockCityRepository.create.mockReturnValue(newCity);
      mockCityRepository.save.mockResolvedValue(newCity);
      mockLocationRepository.create.mockReturnValue(newLocation);
      mockLocationRepository.save.mockResolvedValue(newLocation);

      const result = await repository.findOrCreateLocation(locationData);

      expect(mockStateRepository.create).toHaveBeenCalledWith({
        code: "TX",
        name: "Texas",
      });
      expect(mockCityRepository.create).toHaveBeenCalledWith({
        name: "Austin",
        stateId: newState.id,
      });
      expect(mockLocationRepository.create).toHaveBeenCalledWith({
        displayName: "Austin, TX",
        cityId: newCity.id,
        remoteAllowed: false,
      });
      expect(result.city).toEqual({ ...newCity, state: newState });
    });

    it("should handle remote locations correctly", async () => {
      const locationData: LocationData = {
        displayName: "Seattle, WA (Remote)",
        cityName: "Seattle",
        stateCode: "WA",
        remoteAllowed: true,
      };

      const existingState = {
        id: "state-uuid-1",
        code: "WA",
        name: "Washington",
      };

      const existingCity = {
        id: "city-uuid-1",
        name: "Seattle",
        stateId: "state-uuid-1",
        state: existingState,
      };

      const newLocation = {
        id: "location-uuid-1",
        displayName: "Seattle, WA (Remote)",
        cityId: "city-uuid-1",
        remoteAllowed: true,
      };

      mockLocationRepository.findOne.mockResolvedValue(null);
      mockStateRepository.findOne.mockResolvedValue(existingState);
      mockCityRepository.findOne.mockResolvedValue(existingCity);
      mockLocationRepository.create.mockReturnValue(newLocation);
      mockLocationRepository.save.mockResolvedValue(newLocation);

      const result = await repository.findOrCreateLocation(locationData);

      expect(mockLocationRepository.create).toHaveBeenCalledWith({
        displayName: "Seattle, WA (Remote)",
        cityId: existingCity.id,
        remoteAllowed: true,
      });
    });

    it("should handle unknown state codes", async () => {
      const locationData: LocationData = {
        displayName: "Unknown City, ZZ",
        cityName: "Unknown City",
        stateCode: "ZZ",
        remoteAllowed: false,
      };

      const newState = {
        id: "state-uuid-1",
        code: "ZZ",
        name: "ZZ",
      };

      mockLocationRepository.findOne.mockResolvedValue(null);
      mockStateRepository.findOne.mockResolvedValue(null);
      mockCityRepository.findOne.mockResolvedValue(null);

      mockStateRepository.create.mockReturnValue(newState);
      mockStateRepository.save.mockResolvedValue(newState);
      mockCityRepository.create.mockReturnValue({
        id: "city-uuid-1",
        name: "Unknown City",
        stateId: "state-uuid-1",
      });
      mockCityRepository.save.mockResolvedValue({
        id: "city-uuid-1",
        name: "Unknown City",
        stateId: "state-uuid-1",
      });
      mockLocationRepository.create.mockReturnValue({
        id: "location-uuid-1",
        displayName: "Unknown City, ZZ",
        cityId: "city-uuid-1",
        remoteAllowed: false,
      });
      mockLocationRepository.save.mockResolvedValue({
        id: "location-uuid-1",
        displayName: "Unknown City, ZZ",
        cityId: "city-uuid-1",
        remoteAllowed: false,
      });

      await repository.findOrCreateLocation(locationData);

      expect(mockStateRepository.create).toHaveBeenCalledWith({
        code: "ZZ",
        name: "ZZ",
      });
    });
  });

  describe("parseLocationString", () => {
    it('should parse standard "City, State" format', async () => {
      const result = await repository.parseLocationString("San Francisco, CA");

      expect(result).toEqual({
        displayName: "San Francisco, CA",
        cityName: "San Francisco",
        stateCode: "CA",
        remoteAllowed: false,
      });
    });

    it("should parse remote locations", async () => {
      const result = await repository.parseLocationString(
        "New York, NY (Remote)"
      );

      expect(result).toEqual({
        displayName: "New York, NY (Remote)",
        cityName: "New York",
        stateCode: "NY",
        remoteAllowed: true,
      });
    });

    it("should handle case-insensitive remote indicators", async () => {
      const result = await repository.parseLocationString(
        "Austin, TX (REMOTE)"
      );

      expect(result).toEqual({
        displayName: "Austin, TX (Remote)",
        cityName: "Austin",
        stateCode: "TX",
        remoteAllowed: true,
      });
    });

    it("should handle malformed location strings", async () => {
      const result = await repository.parseLocationString(
        "Invalid Location Format"
      );

      expect(result).toEqual({
        displayName: "Invalid Location Format",
        cityName: "Invalid Location Format",
        stateCode: "XX",
        remoteAllowed: false,
      });
    });

    it("should handle remote malformed location strings", async () => {
      const result = await repository.parseLocationString("Invalid (Remote)");

      expect(result).toEqual({
        displayName: "Invalid (Remote)",
        cityName: "Invalid",
        stateCode: "XX",
        remoteAllowed: true,
      });
    });
  });

  describe("findByDisplayName", () => {
    it("should find location by display name", async () => {
      const locationName = "San Francisco, CA";
      const expectedLocation = {
        id: "location-uuid-1",
        displayName: locationName,
        city: {
          id: "city-uuid-1",
          name: "San Francisco",
          state: {
            id: "state-uuid-1",
            code: "CA",
            name: "California",
          },
        },
      };

      mockLocationRepository.findOne.mockResolvedValue(expectedLocation);

      const result = await repository.findByDisplayName(locationName);

      expect(mockLocationRepository.findOne).toHaveBeenCalledWith({
        where: { displayName: locationName },
        relations: ["city", "city.state"],
      });
      expect(result).toEqual(expectedLocation);
    });

    it("should return null when location not found", async () => {
      const locationName = "Nonexistent, XX";

      mockLocationRepository.findOne.mockResolvedValue(null);

      const result = await repository.findByDisplayName(locationName);

      expect(result).toBeNull();
    });
  });

  describe("findAll", () => {
    it("should return all locations with relations", async () => {
      const expectedLocations = [
        {
          id: "location-uuid-1",
          displayName: "San Francisco, CA",
          city: {
            id: "city-uuid-1",
            name: "San Francisco",
            state: {
              id: "state-uuid-1",
              code: "CA",
              name: "California",
            },
          },
          jobOffers: [],
        },
      ];

      mockLocationRepository.find.mockResolvedValue(expectedLocations);

      const result = await repository.findAll();

      expect(mockLocationRepository.find).toHaveBeenCalledWith({
        relations: ["city", "city.state", "jobOffers"],
      });
      expect(result).toEqual(expectedLocations);
    });
  });

  describe("count", () => {
    it("should return total count of locations", async () => {
      const expectedCount = 42;

      mockLocationRepository.count.mockResolvedValue(expectedCount);

      const result = await repository.count();

      expect(mockLocationRepository.count).toHaveBeenCalled();
      expect(result).toBe(expectedCount);
    });
  });
});
