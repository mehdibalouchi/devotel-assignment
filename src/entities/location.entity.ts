import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { City } from "./city.entity";
import { JobOffer } from "./job-offer.entity";

@Entity("locations")
@Index(["displayName"], { unique: true })
export class Location {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  displayName: string;

  @ManyToOne(() => City, (city) => city.locations)
  @JoinColumn({ name: "cityId" })
  city: City;

  @Column()
  cityId: string;

  @Column({ default: false })
  remoteAllowed: boolean;

  @OneToMany(() => JobOffer, (jobOffer) => jobOffer.location)
  jobOffers: JobOffer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
