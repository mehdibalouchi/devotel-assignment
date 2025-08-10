import { UnifiedJob } from '../../interfaces/job-provider.interface';

export interface DataTransformer<T> {
  transform(rawData: T): UnifiedJob;
  getProviderId(): string;
}