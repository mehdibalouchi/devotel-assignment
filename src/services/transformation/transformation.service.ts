import { Injectable } from '@nestjs/common';
import { Provider1Job, Provider2Job, UnifiedJob } from '../../interfaces/job-provider.interface';
import { Provider1TransformerService } from './provider1-transformer.service';
import { Provider2TransformerService } from './provider2-transformer.service';

@Injectable()
export class TransformationService {
  constructor(
    private readonly provider1Transformer: Provider1TransformerService,
    private readonly provider2Transformer: Provider2TransformerService,
  ) {}

  transformProvider1Jobs(jobs: Provider1Job[]): UnifiedJob[] {
    return jobs.map(job => this.provider1Transformer.transform(job));
  }

  transformProvider2Jobs(jobs: Provider2Job[]): UnifiedJob[] {
    return jobs.map(job => this.provider2Transformer.transform(job));
  }
}