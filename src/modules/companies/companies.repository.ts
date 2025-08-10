import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../entities/company.entity";

export interface CompanyData {
  name: string;
  website?: string;
  industry?: string;
}

@Injectable()
export class CompaniesRepository {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>
  ) {}

  async findOrCreateByName(companyData: CompanyData): Promise<Company> {
    let company = await this.companyRepository.findOne({
      where: { name: companyData.name },
    });

    if (company) {
      let shouldUpdate = false;

      if (!company.website && companyData.website) {
        company.website = companyData.website;
        shouldUpdate = true;
      }

      if (!company.industry && companyData.industry) {
        company.industry = companyData.industry;
        shouldUpdate = true;
      }

      if (shouldUpdate) {
        company = await this.companyRepository.save(company);
      }

      return company;
    }

    const newCompany = this.companyRepository.create({
      name: companyData.name,
      website: companyData.website || null,
      industry: companyData.industry || null,
    });

    return await this.companyRepository.save(newCompany);
  }

  async findByName(name: string): Promise<Company | null> {
    return await this.companyRepository.findOne({
      where: { name },
    });
  }

  async findAll(): Promise<Company[]> {
    return await this.companyRepository.find({
      relations: ["jobOffers"],
    });
  }

  async count(): Promise<number> {
    return await this.companyRepository.count();
  }
}
