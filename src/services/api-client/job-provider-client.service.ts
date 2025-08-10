import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  Provider1Job,
  Provider2Job,
} from "../../interfaces/job-provider.interface";
import { HttpClientService } from "./http-client.service";

export interface Provider1Response {
  requestId: string;
  timestamp: string;
  jobs: Provider1Job[];
}

export interface Provider2Response {
  status: string;
  data: {
    jobsList: Record<string, Omit<Provider2Job, "jobId">>;
  };
}

@Injectable()
export class JobProviderClientService {
  private readonly logger = new Logger(JobProviderClientService.name);

  constructor(
    private readonly httpClient: HttpClientService,
    private readonly configService: ConfigService
  ) {}

  async fetchProvider1Jobs(): Promise<Provider1Job[]> {
    try {
      const url = this.configService.get<string>("PROVIDER1_API_URL");
      if (!url) {
        throw new Error("PROVIDER1_API_URL is not configured");
      }

      this.logger.log("Fetching jobs from Provider 1");
      const response = await this.httpClient.retryableGet<Provider1Response>(
        url
      );

      this.logger.log(
        `Successfully fetched ${response.jobs.length} jobs from Provider 1`
      );
      return response.jobs;
    } catch (error) {
      this.logger.error("Failed to fetch jobs from Provider 1", error.message);
      throw new Error(`Provider 1 API error: ${error.message}`);
    }
  }

  async fetchProvider2Jobs(): Promise<Provider2Job[]> {
    try {
      const url = this.configService.get<string>("PROVIDER2_API_URL");
      if (!url) {
        throw new Error("PROVIDER2_API_URL is not configured");
      }

      this.logger.log("Fetching jobs from Provider 2");
      const response = await this.httpClient.retryableGet<Provider2Response>(
        url
      );

      if (!response.data?.jobsList) {
        this.logger.warn("Provider 2 API returned invalid structure");
        return [];
      }

      const jobs: Provider2Job[] = Object.entries(response.data.jobsList).map(
        ([jobId, jobData]) => ({
          jobId,
          ...jobData,
        })
      );

      this.logger.log(
        `Successfully fetched ${jobs.length} jobs from Provider 2`
      );
      return jobs;
    } catch (error) {
      this.logger.error("Failed to fetch jobs from Provider 2", error.message);
      throw new Error(`Provider 2 API error: ${error.message}`);
    }
  }

  async fetchAllJobs(): Promise<{
    provider1Jobs: Provider1Job[];
    provider2Jobs: Provider2Job[];
  }> {
    const results = await Promise.allSettled([
      this.fetchProvider1Jobs(),
      this.fetchProvider2Jobs(),
    ]);

    const provider1Jobs =
      results[0].status === "fulfilled" ? results[0].value : [];
    const provider2Jobs =
      results[1].status === "fulfilled" ? results[1].value : [];

    if (results[0].status === "rejected") {
      this.logger.warn(`Provider 1 failed: ${results[0].reason.message}`);
    }

    if (results[1].status === "rejected") {
      this.logger.warn(`Provider 2 failed: ${results[1].reason.message}`);
    }

    return { provider1Jobs, provider2Jobs };
  }
}
