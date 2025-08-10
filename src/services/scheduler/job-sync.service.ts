import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SchedulerRegistry } from "@nestjs/schedule";
import { CronJob } from "@nestjs/schedule/node_modules/cron";
import { JobOffersService } from "../../modules/job-offers/job-offers.service";
import { JobProviderClientService } from "../api-client/job-provider-client.service";
import { TransformationService } from "../transformation/transformation.service";

@Injectable()
export class JobSyncService implements OnModuleInit {
  private readonly logger = new Logger(JobSyncService.name);
  private isRunning = false;

  constructor(
    private readonly jobProviderClient: JobProviderClientService,
    private readonly transformationService: TransformationService,
    private readonly jobOffersService: JobOffersService,
    private readonly configService: ConfigService,
    private readonly schedulerRegistry: SchedulerRegistry
  ) {}

  onModuleInit() {
    const cronSchedule = this.configService.get<string>(
      "CRON_SCHEDULE",
      "0 */2 * * *"
    );
    this.logger.log(`Setting up cron job with schedule: ${cronSchedule}`);

    const job = new CronJob(cronSchedule, () => {
      this.syncJobs();
    });

    this.schedulerRegistry.addCronJob("jobSync", job);
    job.start();

    this.logger.log("Job synchronization cron job started");
  }

  async syncJobs(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn("Job sync is already running, skipping this iteration");
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      this.logger.log("Starting job synchronization");

      const { provider1Jobs, provider2Jobs } =
        await this.jobProviderClient.fetchAllJobs();

      this.logger.log(
        `Fetched ${provider1Jobs.length} jobs from Provider 1 and ${provider2Jobs.length} jobs from Provider 2`
      );

      const unifiedJobs = [
        ...this.transformationService.transformProvider1Jobs(provider1Jobs),
        ...this.transformationService.transformProvider2Jobs(provider2Jobs),
      ];

      if (unifiedJobs.length === 0) {
        this.logger.warn("No jobs to sync");
        return;
      }

      const savedJobs = await this.jobOffersService.saveJobs(unifiedJobs);

      const duration = Date.now() - startTime;
      this.logger.log(
        `Job synchronization completed successfully. ` +
          `Processed ${unifiedJobs.length} jobs, saved ${savedJobs.length} jobs in ${duration}ms`
      );

      const totalJobs = await this.jobOffersService.getJobCount();
      this.logger.log(`Total jobs in database: ${totalJobs}`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Job synchronization failed after ${duration}ms: ${error.message}`,
        error.stack
      );
    } finally {
      this.isRunning = false;
    }
  }

  async manualSync(): Promise<{
    success: boolean;
    message: string;
    jobsProcessed?: number;
  }> {
    if (this.isRunning) {
      return {
        success: false,
        message: "Job sync is already running",
      };
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      this.logger.log("Starting manual job synchronization");

      const { provider1Jobs, provider2Jobs } =
        await this.jobProviderClient.fetchAllJobs();

      this.logger.log(
        `Fetched ${provider1Jobs.length} jobs from Provider 1 and ${provider2Jobs.length} jobs from Provider 2`
      );

      const unifiedJobs = [
        ...this.transformationService.transformProvider1Jobs(provider1Jobs),
        ...this.transformationService.transformProvider2Jobs(provider2Jobs),
      ];

      if (unifiedJobs.length === 0) {
        this.logger.warn("No jobs to sync");
      } else {
        await this.jobOffersService.saveJobs(unifiedJobs);
      }

      const totalJobs = await this.jobOffersService.getJobCount();
      const duration = Date.now() - startTime;

      this.logger.log(
        `Manual job synchronization completed successfully in ${duration}ms`
      );

      return {
        success: true,
        message: "Manual job sync completed successfully",
        jobsProcessed: totalJobs,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Manual job synchronization failed after ${duration}ms: ${error.message}`,
        error.stack
      );

      return {
        success: false,
        message: `Manual job sync failed: ${error.message}`,
      };
    } finally {
      this.isRunning = false;
    }
  }

  isJobSyncRunning(): boolean {
    return this.isRunning;
  }
}
