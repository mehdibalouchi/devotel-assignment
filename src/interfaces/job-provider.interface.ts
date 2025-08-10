export interface Provider1Job {
  jobId: string;
  title: string;
  details: {
    location: string;
    type: string;
    salaryRange: string;
  };
  company: {
    name: string;
    industry: string;
  };
  skills: string[];
  postedDate: string;
}

export interface Provider2Job {
  jobId: string;
  position: string;
  location: {
    city: string;
    state: string;
    remote: boolean;
  };
  compensation: {
    min: number;
    max: number;
    currency: string;
  };
  employer: {
    companyName: string;
    website: string;
  };
  requirements: {
    experience: number;
    technologies: string[];
  };
  datePosted: string;
}

export interface CompanyInfo {
  name: string;
  website?: string | null;
  industry?: string | null;
}

export interface UnifiedJob {
  externalId: string;
  providerId: string;
  title: string;
  location: string;
  jobType: string;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  company: CompanyInfo;
  skills: string[];
  experience: string | null;
  remote: boolean;
  postedDate: Date;
}