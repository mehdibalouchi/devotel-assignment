import { Injectable } from "@nestjs/common";
import {
  Provider1Job,
  UnifiedJob,
} from "../../interfaces/job-provider.interface";
import { DataTransformer } from "./data-transformer.interface";

@Injectable()
export class Provider1TransformerService
  implements DataTransformer<Provider1Job>
{
  transform(rawData: Provider1Job): UnifiedJob {
    const salaryRange = this.parseSalaryRange(rawData.details.salaryRange);

    return {
      externalId: rawData.jobId,
      providerId: this.getProviderId(),
      title: rawData.title,
      location: rawData.details.location,
      jobType: rawData.details.type,
      salaryMin: salaryRange.min,
      salaryMax: salaryRange.max,
      currency: salaryRange.currency,
      company: {
        name: rawData.company.name,
        website: null,
        industry: rawData.company.industry,
      },
      skills: rawData.skills,
      experience: null,
      remote: rawData.details.location.toLowerCase().includes("remote"),
      postedDate: new Date(rawData.postedDate),
    };
  }

  getProviderId(): string {
    return "provider1";
  }

  private parseSalaryRange(salaryRange: string): {
    min: number | null;
    max: number | null;
    currency: string;
  } {
    if (!salaryRange) {
      return { min: null, max: null, currency: "USD" };
    }

    const regex =
      /\$?([\d,]+(?:\.\d+)?)\s*([km])?(?:\s*-\s*\$?([\d,]+(?:\.\d+)?)\s*([km])?)?/i;
    const match = salaryRange.match(regex);

    if (!match) {
      return { min: null, max: null, currency: "USD" };
    }

    const parseValue = (value: string, suffix: string): number => {
      const numValue = parseFloat(value.replace(/,/g, ""));
      if (suffix?.toLowerCase() === "k") {
        return numValue * 1000;
      } else if (suffix?.toLowerCase() === "m") {
        return numValue * 1000000;
      }
      return numValue;
    };

    const min = match[1] ? parseValue(match[1], match[2]) : null;
    const max = match[3] ? parseValue(match[3], match[4]) : min;

    return { min, max, currency: "USD" };
  }
}
