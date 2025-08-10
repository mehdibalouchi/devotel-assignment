import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { JobOffer } from "../../entities/job-offer.entity";
import { UnifiedJob } from "../../interfaces/job-provider.interface";
import { CompaniesService } from "../companies/companies.service";
import { LocationsService } from "../locations/locations.service";

export interface JobOffersFilter {
  title?: string;
  location?: string;
  minSalary?: number;
  maxSalary?: number;
  companyName?: string;
  skills?: string[];
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

@Injectable()
export class JobOffersRepository {
  constructor(
    @InjectRepository(JobOffer)
    private readonly jobOfferRepository: Repository<JobOffer>,
    private readonly companiesService: CompaniesService,
    private readonly locationsService: LocationsService
  ) {}

  async upsertJobs(jobs: UnifiedJob[]): Promise<JobOffer[]> {
    const jobOffers: JobOffer[] = [];

    for (const job of jobs) {
      const company = await this.companiesService.findOrCreateCompany(
        job.company
      );

      const location = await this.locationsService.findOrCreateLocation(
        job.location
      );

      const jobOffer = this.jobOfferRepository.create({
        externalId: job.externalId,
        providerId: job.providerId,
        title: job.title,
        locationId: location.id,
        jobType: job.jobType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        currency: job.currency,
        companyId: company.id,
        skills: job.skills,
        experience: job.experience,
        remote: job.remote,
        postedDate: job.postedDate,
      });

      jobOffers.push(jobOffer);
    }

    return await this.jobOfferRepository.save(jobOffers, {
      chunk: 100,
    });
  }

  async findWithFilters(
    filters: JobOffersFilter = {},
    pagination: PaginationOptions = {}
  ): Promise<{ data: JobOffer[]; total: number }> {
    const { page = 1, limit = 20 } = pagination;
    const offset = (page - 1) * limit;

    const queryBuilder = this.jobOfferRepository
      .createQueryBuilder("job")
      .leftJoinAndSelect("job.company", "company")
      .leftJoinAndSelect("job.location", "location")
      .leftJoinAndSelect("location.city", "city")
      .leftJoinAndSelect("city.state", "state");

    if (filters.title) {
      queryBuilder.andWhere("job.title ILIKE :title", {
        title: `%${filters.title}%`,
      });
    }

    if (filters.location) {
      queryBuilder.andWhere("location.displayName ILIKE :location", {
        location: `%${filters.location}%`,
      });
    }

    if (filters.companyName) {
      queryBuilder.andWhere("company.name ILIKE :companyName", {
        companyName: `%${filters.companyName}%`,
      });
    }

    if (filters.minSalary !== undefined) {
      queryBuilder.andWhere("job.salaryMin >= :minSalary", {
        minSalary: filters.minSalary,
      });
    }

    if (filters.maxSalary !== undefined) {
      queryBuilder.andWhere("job.salaryMax <= :maxSalary", {
        maxSalary: filters.maxSalary,
      });
    }

    if (filters.skills && filters.skills.length > 0) {
      queryBuilder.andWhere("job.skills && :skills", {
        skills: filters.skills,
      });
    }

    queryBuilder.orderBy("job.postedDate", "DESC").skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  async findByExternalIdAndProvider(
    externalId: string,
    providerId: string
  ): Promise<JobOffer | null> {
    return await this.jobOfferRepository.findOne({
      where: { externalId, providerId },
    });
  }

  async count(): Promise<number> {
    return await this.jobOfferRepository.count();
  }
}
