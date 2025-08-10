import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Company } from './company.entity';
import { Location } from './location.entity';

@Entity('job_offers')
@Index(['externalId', 'providerId'], { unique: true })
export class JobOffer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  externalId: string;

  @Column()
  providerId: string;

  @Column()
  title: string;

  @ManyToOne(() => Location, (location) => location.jobOffers, { eager: true })
  @JoinColumn({ name: 'locationId' })
  location: Location;

  @Column()
  locationId: string;

  @Column({ nullable: true })
  jobType: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  salaryMin: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  salaryMax: number;

  @Column({ default: 'USD' })
  currency: string;

  @ManyToOne(() => Company, (company) => company.jobOffers, { eager: true })
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column()
  companyId: string;

  @Column('text', { array: true, default: '{}' })
  skills: string[];

  @Column({ nullable: true })
  experience: string;

  @Column({ default: false })
  remote: boolean;

  @Column('timestamp')
  postedDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}