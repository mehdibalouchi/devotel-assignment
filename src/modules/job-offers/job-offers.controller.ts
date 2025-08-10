import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Query,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { JobOffersQueryDto } from "./dto/job-offers-query.dto";
import { JobOffersResponseDto } from "./dto/job-offers-response.dto";
import { JobOffersService } from "./job-offers.service";

@ApiTags("Job Offers")
@Controller("api/job-offers")
export class JobOffersController {
  constructor(private readonly jobOffersService: JobOffersService) {}

  @Get()
  @ApiOperation({ summary: "Get job offers with filtering and pagination" })
  @ApiResponse({
    status: 200,
    description: "Job offers retrieved successfully",
    type: JobOffersResponseDto,
    schema: {
      example: {
        data: [
          {
            id: "e63039b9-63de-4181-9c84-5b5d15880db0",
            externalId: "P1-200",
            providerId: "provider1",
            title: "Software Engineer",
            location: {
              id: "c41e40b2-73e6-4924-98b6-83e1da55fab6",
              displayName: "San Francisco, CA",
              city: {
                id: "890ded5d-6a04-4695-9aab-46457b568a18",
                name: "San Francisco",
                state: {
                  id: "f5c9daaa-c581-45a4-a58e-300633e11033",
                  code: "CA",
                  name: "California",
                },
              },
              remoteAllowed: false,
            },
            jobType: "Full-Time",
            salaryMin: 92000,
            salaryMax: 133000,
            currency: "USD",
            company: {
              id: "bbdad6ca-bb57-4aaf-9848-29f6f765d66d",
              name: "TechCorp",
              website: "https://techcorp.com",
              industry: "Technology",
            },
            skills: ["JavaScript", "React", "Node.js"],
            experience: "3+ years",
            remote: false,
            postedDate: "2025-08-10T08:39:47.009Z",
            createdAt: "2025-08-10T05:51:01.917Z",
            updatedAt: "2025-08-10T05:51:01.917Z",
          },
        ],
        total: 150,
        page: 1,
        limit: 20,
        totalPages: 8,
        hasNextPage: true,
        hasPreviousPage: false,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: "Invalid query parameters",
  })
  @ApiResponse({
    status: 500,
    description: "Internal server error",
  })
  async getJobOffers(
    @Query() query: JobOffersQueryDto
  ): Promise<JobOffersResponseDto> {
    try {
      const { page = 1, limit = 20, ...filters } = query;

      if (
        filters.minSalary &&
        filters.maxSalary &&
        filters.minSalary > filters.maxSalary
      ) {
        throw new HttpException(
          "minSalary cannot be greater than maxSalary",
          HttpStatus.BAD_REQUEST
        );
      }

      const result = await this.jobOffersService.findJobs(filters, {
        page,
        limit,
      });

      const totalPages = Math.ceil(result.total / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        data: result.data,
        total: result.total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
