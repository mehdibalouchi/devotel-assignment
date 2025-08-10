import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { City } from "../../entities/city.entity";
import { Location } from "../../entities/location.entity";
import { State } from "../../entities/state.entity";

export interface LocationData {
  displayName: string;
  cityName: string;
  stateCode: string;
  remoteAllowed?: boolean;
}

@Injectable()
export class LocationsRepository {
  private readonly stateNames = {
    AL: "Alabama",
    AK: "Alaska",
    AZ: "Arizona",
    AR: "Arkansas",
    CA: "California",
    CO: "Colorado",
    CT: "Connecticut",
    DE: "Delaware",
    FL: "Florida",
    GA: "Georgia",
    HI: "Hawaii",
    ID: "Idaho",
    IL: "Illinois",
    IN: "Indiana",
    IA: "Iowa",
    KS: "Kansas",
    KY: "Kentucky",
    LA: "Louisiana",
    ME: "Maine",
    MD: "Maryland",
    MA: "Massachusetts",
    MI: "Michigan",
    MN: "Minnesota",
    MS: "Mississippi",
    MO: "Missouri",
    MT: "Montana",
    NE: "Nebraska",
    NV: "Nevada",
    NH: "New Hampshire",
    NJ: "New Jersey",
    NM: "New Mexico",
    NY: "New York",
    NC: "North Carolina",
    ND: "North Dakota",
    OH: "Ohio",
    OK: "Oklahoma",
    OR: "Oregon",
    PA: "Pennsylvania",
    RI: "Rhode Island",
    SC: "South Carolina",
    SD: "South Dakota",
    TN: "Tennessee",
    TX: "Texas",
    UT: "Utah",
    VT: "Vermont",
    VA: "Virginia",
    WA: "Washington",
    WV: "West Virginia",
    WI: "Wisconsin",
    WY: "Wyoming",
    DC: "District of Columbia",
  };

  constructor(
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
    @InjectRepository(City)
    private readonly cityRepository: Repository<City>,
    @InjectRepository(State)
    private readonly stateRepository: Repository<State>
  ) {}

  async findOrCreateLocation(locationData: LocationData): Promise<Location> {
    let location = await this.locationRepository.findOne({
      where: { displayName: locationData.displayName },
      relations: ["city", "city.state"],
    });

    if (location) {
      return location;
    }

    let state = await this.stateRepository.findOne({
      where: { code: locationData.stateCode.toUpperCase() },
    });

    if (!state) {
      const stateCode = locationData.stateCode.toUpperCase();
      state = this.stateRepository.create({
        code: stateCode,
        name: this.stateNames[stateCode] || stateCode,
      });
      state = await this.stateRepository.save(state);
    }

    let city = await this.cityRepository.findOne({
      where: {
        name: locationData.cityName,
        stateId: state.id,
      },
      relations: ["state"],
    });

    if (!city) {
      city = this.cityRepository.create({
        name: locationData.cityName,
        stateId: state.id,
      });
      city = await this.cityRepository.save(city);
      city.state = state;
    }

    location = this.locationRepository.create({
      displayName: locationData.displayName,
      cityId: city.id,
      remoteAllowed: locationData.remoteAllowed || false,
    });

    location = await this.locationRepository.save(location);
    location.city = city;

    return location;
  }

  async parseLocationString(locationString: string): Promise<LocationData> {
    const isRemote = locationString.toLowerCase().includes("remote");
    const cleanLocation = locationString
      .replace(/\s*\(remote\)\s*/gi, "")
      .trim();

    const parts = cleanLocation.split(",").map((part) => part.trim());

    if (parts.length !== 2) {
      return {
        displayName: locationString,
        cityName: cleanLocation,
        stateCode: "XX",
        remoteAllowed: isRemote,
      };
    }

    const [cityName, stateCode] = parts;

    return {
      displayName: isRemote ? `${cleanLocation} (Remote)` : cleanLocation,
      cityName: cityName,
      stateCode: stateCode,
      remoteAllowed: isRemote,
    };
  }

  async findByDisplayName(displayName: string): Promise<Location | null> {
    return await this.locationRepository.findOne({
      where: { displayName },
      relations: ["city", "city.state"],
    });
  }

  async findAll(): Promise<Location[]> {
    return await this.locationRepository.find({
      relations: ["city", "city.state", "jobOffers"],
    });
  }

  async count(): Promise<number> {
    return await this.locationRepository.count();
  }
}
