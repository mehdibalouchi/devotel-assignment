import { Injectable, Logger } from '@nestjs/common';
import { JobOffersRepository, JobOffersFilter, PaginationOptions } from './job-offers.repository';
import { JobOffer } from '../../entities/job-offer.entity';
import { UnifiedJob } from '../../interfaces/job-provider.interface';

@Injectable()
export class JobOffersService {
  private readonly logger = new Logger(JobOffersService.name);

  constructor(
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  async saveJobs(jobs: UnifiedJob[]): Promise<JobOffer[]> {
    this.logger.log(`Saving ${jobs.length} job offers`);
    return await this.jobOffersRepository.upsertJobs(jobs);
  }

  async findJobs(
    filters: JobOffersFilter = {},
    pagination: PaginationOptions = {},
  ): Promise<{ data: JobOffer[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20 } = pagination;
    
    const result = await this.jobOffersRepository.findWithFilters(filters, pagination);
    
    return {
      ...result,
      page,
      limit,
    };
  }

  async getJobCount(): Promise<number> {
    return await this.jobOffersRepository.count();
  }
}