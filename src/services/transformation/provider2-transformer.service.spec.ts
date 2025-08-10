import { Provider2TransformerService } from './provider2-transformer.service';
import { Provider2Job } from '../../interfaces/job-provider.interface';

describe('Provider2TransformerService', () => {
  let service: Provider2TransformerService;

  beforeEach(() => {
    service = new Provider2TransformerService();
  });

  it('should transform Provider2Job to UnifiedJob', () => {
    const provider2Job: Provider2Job = {
      jobId: 'job-456',
      position: 'Frontend Developer',
      location: {
        city: 'San Francisco',
        state: 'CA',
        remote: false,
      },
      compensation: {
        min: 90000,
        max: 130000,
        currency: 'USD',
      },
      employer: {
        companyName: 'Big Tech',
        website: 'https://bigtech.com',
      },
      requirements: {
        experience: 3,
        technologies: ['React', 'TypeScript', 'CSS'],
      },
      datePosted: '2024-01-18T08:00:00Z',
    };

    const result = service.transform(provider2Job);

    expect(result).toEqual({
      externalId: 'job-456',
      providerId: 'provider2',
      title: 'Frontend Developer',
      location: 'San Francisco, CA',
      jobType: null,
      salaryMin: 90000,
      salaryMax: 130000,
      currency: 'USD',
      company: {
        name: 'Big Tech',
        website: 'https://bigtech.com',
        industry: null,
      },
      skills: ['React', 'TypeScript', 'CSS'],
      experience: '3',
      remote: false,
      postedDate: new Date('2024-01-18T08:00:00Z'),
    });
  });

  it('should handle remote jobs correctly', () => {
    const provider2Job: Provider2Job = {
      jobId: 'job-789',
      position: 'Backend Engineer',
      location: {
        city: 'Austin',
        state: 'TX',
        remote: true,
      },
      compensation: {
        min: 110000,
        max: 150000,
        currency: 'USD',
      },
      employer: {
        companyName: 'Remote First',
        website: 'https://remotefirst.com',
      },
      requirements: {
        experience: 5,
        technologies: ['Node.js', 'PostgreSQL'],
      },
      datePosted: '2024-01-22T12:00:00Z',
    };

    const result = service.transform(provider2Job);

    expect(result.location).toBe('Austin, TX (Remote)');
    expect(result.remote).toBe(true);
  });
});