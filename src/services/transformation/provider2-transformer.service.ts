import { Injectable } from '@nestjs/common';
import { Provider2Job, UnifiedJob } from '../../interfaces/job-provider.interface';
import { DataTransformer } from './data-transformer.interface';

@Injectable()
export class Provider2TransformerService implements DataTransformer<Provider2Job> {
  transform(rawData: Provider2Job): UnifiedJob {
    return {
      externalId: rawData.jobId,
      providerId: this.getProviderId(),
      title: rawData.position,
      location: this.formatLocation(rawData.location),
      jobType: null,
      salaryMin: rawData.compensation.min,
      salaryMax: rawData.compensation.max,
      currency: rawData.compensation.currency,
      company: {
        name: rawData.employer.companyName,
        website: rawData.employer.website,
        industry: null,
      },
      skills: rawData.requirements.technologies,
      experience: rawData.requirements.experience?.toString(),
      remote: rawData.location.remote,
      postedDate: new Date(rawData.datePosted),
    };
  }

  getProviderId(): string {
    return 'provider2';
  }

  private formatLocation(location: { city: string; state: string; remote: boolean }): string {
    if (location.remote) {
      return `${location.city}, ${location.state} (Remote)`;
    }
    return `${location.city}, ${location.state}`;
  }
}