import { Provider1TransformerService } from './provider1-transformer.service';
import { Provider1Job } from '../../interfaces/job-provider.interface';

describe('Provider1TransformerService', () => {
  let service: Provider1TransformerService;

  beforeEach(() => {
    service = new Provider1TransformerService();
  });

  it('should transform Provider1Job to UnifiedJob', () => {
    const provider1Job: Provider1Job = {
      jobId: 'P1-123',
      title: 'Software Engineer',
      details: {
        location: 'New York, NY',
        type: 'Full-time',
        salaryRange: '$80,000 - $120,000',
      },
      company: {
        name: 'Tech Corp',
        industry: 'Technology',
      },
      skills: ['JavaScript', 'Node.js'],
      postedDate: '2024-01-15T10:00:00Z',
    };

    const result = service.transform(provider1Job);

    expect(result).toEqual({
      externalId: 'P1-123',
      providerId: 'provider1',
      title: 'Software Engineer',
      location: 'New York, NY',
      jobType: 'Full-time',
      salaryMin: 80000,
      salaryMax: 120000,
      currency: 'USD',
      company: {
        name: 'Tech Corp',
        website: null,
        industry: 'Technology',
      },
      skills: ['JavaScript', 'Node.js'],
      experience: null,
      remote: false,
      postedDate: new Date('2024-01-15T10:00:00Z'),
    });
  });

  it('should handle remote jobs', () => {
    const provider1Job: Provider1Job = {
      jobId: 'P1-456',
      title: 'Remote Developer',
      details: {
        location: 'Remote',
        type: 'Contract',
        salaryRange: '$100,000',
      },
      company: {
        name: 'Remote Co',
        industry: 'Software',
      },
      skills: ['Python'],
      postedDate: '2024-01-20T10:00:00Z',
    };

    const result = service.transform(provider1Job);

    expect(result.remote).toBe(true);
    expect(result.salaryMin).toBe(100000);
    expect(result.salaryMax).toBe(100000);
  });

  it('should handle missing salary range', () => {
    const provider1Job: Provider1Job = {
      jobId: 'P1-789',
      title: 'Junior Developer',
      details: {
        location: 'Boston, MA',
        type: 'Full-time',
        salaryRange: '',
      },
      company: {
        name: 'Startup Inc',
        industry: 'Tech',
      },
      skills: ['React'],
      postedDate: '2024-01-25T10:00:00Z',
    };

    const result = service.transform(provider1Job);

    expect(result.salaryMin).toBeNull();
    expect(result.salaryMax).toBeNull();
    expect(result.currency).toBe('USD');
  });

  it('should parse salary with k suffix', () => {
    const provider1Job: Provider1Job = {
      jobId: 'P1-999',
      title: 'Developer',
      details: {
        location: 'Austin, TX',
        type: 'Full-time',
        salaryRange: '$80k - $120k',
      },
      company: {
        name: 'Tech Co',
        industry: 'Software',
      },
      skills: ['TypeScript'],
      postedDate: '2024-01-30T10:00:00Z',
    };

    const result = service.transform(provider1Job);

    expect(result.salaryMin).toBe(80000);
    expect(result.salaryMax).toBe(120000);
  });

  it('should parse salary with m suffix', () => {
    const provider1Job: Provider1Job = {
      jobId: 'P1-888',
      title: 'Senior Executive',
      details: {
        location: 'San Francisco, CA',
        type: 'Full-time',
        salaryRange: '$1.2m - $1.5m',
      },
      company: {
        name: 'Big Corp',
        industry: 'Finance',
      },
      skills: ['Leadership'],
      postedDate: '2024-02-01T10:00:00Z',
    };

    const result = service.transform(provider1Job);

    expect(result.salaryMin).toBe(1200000);
    expect(result.salaryMax).toBe(1500000);
  });

  it('should parse single salary with k suffix', () => {
    const provider1Job: Provider1Job = {
      jobId: 'P1-777',
      title: 'Mid-level Developer',
      details: {
        location: 'Denver, CO',
        type: 'Full-time',
        salaryRange: '$95k',
      },
      company: {
        name: 'Tech Startup',
        industry: 'Technology',
      },
      skills: ['Python'],
      postedDate: '2024-02-05T10:00:00Z',
    };

    const result = service.transform(provider1Job);

    expect(result.salaryMin).toBe(95000);
    expect(result.salaryMax).toBe(95000);
  });
});