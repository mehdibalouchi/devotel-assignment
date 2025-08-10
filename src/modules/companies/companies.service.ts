import { Injectable, Logger } from '@nestjs/common';
import { CompaniesRepository, CompanyData } from './companies.repository';
import { Company } from '../../entities/company.entity';

@Injectable()
export class CompaniesService {
  private readonly logger = new Logger(CompaniesService.name);

  constructor(private readonly companiesRepository: CompaniesRepository) {}

  async findOrCreateCompany(companyData: CompanyData): Promise<Company> {
    this.logger.debug(`Finding or creating company: ${companyData.name}`);
    return await this.companiesRepository.findOrCreateByName(companyData);
  }

  async findByName(name: string): Promise<Company | null> {
    return await this.companiesRepository.findByName(name);
  }

  async findAll(): Promise<Company[]> {
    return await this.companiesRepository.findAll();
  }

  async getCompanyCount(): Promise<number> {
    return await this.companiesRepository.count();
  }
}