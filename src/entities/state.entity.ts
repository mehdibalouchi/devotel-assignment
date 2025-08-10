import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { City } from "./city.entity";

@Entity("states")
@Index(["code"], { unique: true })
@Index(["name"], { unique: true })
export class State {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 2 })
  code: string;

  @Column()
  name: string;

  @Column({ default: "US" })
  country: string;

  @OneToMany(() => City, (city) => city.state)
  cities: City[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
