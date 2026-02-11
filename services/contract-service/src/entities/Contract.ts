import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn
} from "typeorm";

export type ContractStatus = "ACTIVE" | "TERMINATED";

@Entity({ name: "contracts" })
export class Contract {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  tenantId!: number;

  @Column()
  propertyAddress!: string;

  @Column({ type: "date" })
  startDate!: string;

  @Column({ type: "date" })
  endDate!: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  rentAmount!: string;

  @Column({ type: "varchar", length: 20, default: "ACTIVE" })
  status!: ContractStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

