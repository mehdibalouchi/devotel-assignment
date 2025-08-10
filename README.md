# Job Aggregation Service

A NestJS-based backend application that aggregates job offers from multiple providers, transforms them into a unified format, and provides a REST API for querying job data with filtering and pagination.

## Features

- **Multi-Provider Integration**: Fetches job data from two different API providers
- **Data Transformation**: Converts different data structures into a unified format
- **Normalized Data Structure**: Structured location and company data with proper relationships
- **Location Intelligence**: Parses and normalizes location strings with city/state hierarchy
- **Company Deduplication**: Prevents duplicate companies and enriches data progressively
- **Scheduled Synchronization**: Automatic job fetching every 2 hours via cron jobs
- **REST API**: Comprehensive endpoint with filtering, pagination, and search
- **Duplicate Prevention**: Prevents duplicate job entries using composite unique constraints
- **Error Handling**: Robust error handling with retry logic and comprehensive logging
- **Swagger Documentation**: Auto-generated API documentation with comprehensive examples
- **Database Persistence**: PostgreSQL with TypeORM for reliable data storage
- **Docker Support**: Complete containerization for easy deployment
- **Comprehensive Testing**: Unit tests for all major components including new modules

## Tech Stack

- **Backend**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose
- **Scheduling**: NestJS Schedule module with cron jobs
- **HTTP Client**: Axios with retry logic

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL (if running without Docker)

## Quick Start

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd devotel-assignment
npm install
```

### 2. Environment Setup

Copy the environment file and adjust settings if needed:

```bash
cp .env.example .env
```

Default environment variables:
```env
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=job_aggregator

PROVIDER1_API_URL=https://assignment.devotel.io/api/provider1/jobs
PROVIDER2_API_URL=https://assignment.devotel.io/api/provider2/jobs

CRON_SCHEDULE=0 */2 * * *
```

### 3. Start PostgreSQL Database

Using Docker Compose (recommended):
```bash
docker-compose -f docker-compose.dev.yml up -d
```

Or use your local PostgreSQL installation.

### 4. Run the Application

Development mode with hot reload:
```bash
npm run start:dev
```

Production mode:
```bash
npm run build
npm run start:prod
```

### 5. Access the Application

- **API Endpoint**: http://localhost:3000/api/job-offers
- **Swagger Documentation**: http://localhost:3000/api/docs

## Docker Deployment

### Full Stack with Docker Compose

```bash
docker-compose up -d
```

This will start both the application and PostgreSQL database.

### Build Application Image Only

```bash
docker build -t job-aggregator .
```

## API Usage

### GET /api/job-offers

Retrieve job offers with optional filtering and pagination.

#### Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `title` | string | Filter by job title (partial match) | `Software Engineer` |
| `location` | string | Filter by location (partial match) | `New York` |
| `companyName` | string | Filter by company name (partial match) | `Tech Corp` |
| `minSalary` | number | Minimum salary filter | `80000` |
| `maxSalary` | number | Maximum salary filter | `150000` |
| `skills` | string[] | Filter by skills array | `JavaScript,Node.js` |
| `page` | number | Page number (1-based, default: 1) | `2` |
| `limit` | number | Items per page (max: 100, default: 20) | `50` |

#### Example Requests

```bash
# Get all job offers
curl "http://localhost:3000/api/job-offers"

# Filter by title and location
curl "http://localhost:3000/api/job-offers?title=Engineer&location=New York"

# Filter by salary range
curl "http://localhost:3000/api/job-offers?minSalary=80000&maxSalary=120000"

# Pagination
curl "http://localhost:3000/api/job-offers?page=2&limit=10"

# Multiple filters
curl "http://localhost:3000/api/job-offers?title=Developer&skills=JavaScript&skills=React&page=1&limit=25"
```

#### Example Response

The API returns structured data with normalized location and company information:

```json
{
  "data": [
    {
      "id": "e63039b9-63de-4181-9c84-5b5d15880db0",
      "externalId": "P1-200",
      "providerId": "provider1",
      "title": "Senior Software Engineer",
      "location": {
        "id": "c41e40b2-73e6-4924-98b6-83e1da55fab6",
        "displayName": "San Francisco, CA",
        "city": {
          "id": "890ded5d-6a04-4695-9aab-46457b568a18",
          "name": "San Francisco",
          "state": {
            "id": "f5c9daaa-c581-45a4-a58e-300633e11033",
            "code": "CA",
            "name": "California"
          }
        },
        "remoteAllowed": false
      },
      "jobType": "Full-Time",
      "salaryMin": 92000,
      "salaryMax": 133000,
      "currency": "USD",
      "company": {
        "id": "bbdad6ca-bb57-4aaf-9848-29f6f765d66d",
        "name": "TechCorp",
        "website": "https://techcorp.com",
        "industry": "Technology"
      },
      "skills": ["JavaScript", "React", "Node.js"],
      "experience": "3+ years",
      "remote": false,
      "postedDate": "2025-08-10T08:39:47.009Z",
      "createdAt": "2025-08-10T05:51:01.917Z",
      "updatedAt": "2025-08-10T05:51:01.917Z"
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

## Development

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run specific test file
npm test -- job-offers.service.spec.ts
```

### Code Quality

```bash
# Build the project
npm run build

# Format code
npm run format

# Lint code (if configured)
npm run lint
```

## Architecture

### Project Structure

```
src/
├── entities/
│   ├── job-offer.entity.ts          # Main job offer entity
│   ├── company.entity.ts            # Company normalization entity
│   ├── location.entity.ts           # Location entity
│   ├── city.entity.ts               # City entity
│   └── state.entity.ts              # State entity
├── interfaces/
│   └── job-provider.interface.ts    # Type definitions
├── modules/
│   ├── job-offers/
│   │   ├── dto/                     # Data transfer objects
│   │   ├── job-offers.controller.ts # REST API controller
│   │   ├── job-offers.service.ts    # Business logic
│   │   ├── job-offers.repository.ts # Database operations
│   │   └── job-offers.module.ts     # Module configuration
│   ├── companies/
│   │   ├── companies.service.ts     # Company business logic
│   │   ├── companies.repository.ts  # Company data operations
│   │   └── companies.module.ts      # Company module
│   └── locations/
│       ├── locations.service.ts     # Location business logic
│       ├── locations.repository.ts  # Location data operations
│       └── locations.module.ts      # Location module
└── services/
    ├── api-client/                  # HTTP client services
    ├── transformation/              # Data transformation
    └── scheduler/                   # Job synchronization
```

### Data Flow

1. **Scheduled Sync**: Cron job triggers every 2 hours
2. **API Fetching**: Retrieve data from both providers with retry logic
3. **Data Transformation**: Convert to unified format using provider-specific transformers
4. **Location Normalization**: Parse location strings and create normalized city/state hierarchy
5. **Company Deduplication**: Find or create companies and enrich existing data
6. **Duplicate Prevention**: Upsert with composite unique constraints
7. **Database Storage**: Save transformed data to PostgreSQL with proper relationships
8. **API Access**: REST endpoint serves filtered and paginated results with structured data

### Key Components

- **JobSyncService**: Handles scheduled data synchronization
- **TransformationService**: Orchestrates data transformation from multiple providers
- **LocationsService**: Normalizes and manages location data with intelligent parsing
- **CompaniesService**: Manages company deduplication and data enrichment
- **JobOffersRepository**: Database operations with advanced querying and joins
- **JobOffersController**: REST API endpoints with validation and structured responses
- **HttpClientService**: HTTP client with retry logic and error handling

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | `development` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `password` |
| `DB_NAME` | Database name | `job_aggregator` |
| `PROVIDER1_API_URL` | Provider 1 API endpoint | Required |
| `PROVIDER2_API_URL` | Provider 2 API endpoint | Required |
| `CRON_SCHEDULE` | Job sync schedule (cron format) | `0 */2 * * *` |

### Database Schema

The application uses a normalized database structure with the following entities:

#### Core Tables
- **`job_offers`**: Main job data with relationships to companies and locations
- **`companies`**: Normalized company information with deduplication
- **`locations`**: Specific location instances (e.g., "San Francisco, CA (Remote)")
- **`cities`**: City names linked to states
- **`states`**: US states with codes and full names

#### Key Features
- **Composite Unique Index**: `(externalId, providerId)` on job_offers prevents duplicates
- **Location Hierarchy**: Structured city → state → location relationships
- **Company Normalization**: Unique company names with progressive data enrichment
- **Remote Work Support**: `remoteAllowed` flag on locations
- **Full-text Search Support**: Optimized for title, location, and company searches
- **PostgreSQL Arrays**: Skills stored as native array types
- **Audit Fields**: `createdAt` and `updatedAt` timestamps on all entities

## Data Normalization Features

### Location Intelligence
The system automatically parses and normalizes location strings from job providers:

- **Format Recognition**: Handles "City, State" and "City, State (Remote)" formats
- **State Resolution**: Converts state codes to full names (CA → California)
- **Remote Detection**: Identifies and flags remote work opportunities
- **Data Quality**: Handles malformed location strings gracefully
- **Hierarchy Creation**: Builds city → state relationships automatically

**Examples:**
- "San Francisco, CA" → Creates California state, San Francisco city, and location
- "Austin, TX (Remote)" → Same structure with `remoteAllowed: true`
- "Invalid Format" → Fallback handling with "XX" state code

### Company Deduplication
Prevents duplicate companies while enriching existing data:

- **Name-based Matching**: Uses company names as unique identifiers
- **Progressive Enrichment**: Updates missing fields (website, industry) when better data arrives
- **Merge Prevention**: Avoids overwriting existing complete data
- **Relationship Management**: Maintains job offer → company relationships

## Error Handling

- **Retry Logic**: API calls retry up to 3 times with exponential backoff
- **Graceful Degradation**: Partial failures don't stop the entire sync process
- **Comprehensive Logging**: Detailed logs for monitoring and debugging
- **Validation**: Input validation with clear error messages
- **Database Constraints**: Prevents invalid data at the database level

## Monitoring

- Application logs include timing information and error details
- Swagger documentation provides API health monitoring
- Database connection status is logged on startup
- Cron job execution is logged with performance metrics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new functionality
4. Ensure all tests pass
5. Submit a pull request
