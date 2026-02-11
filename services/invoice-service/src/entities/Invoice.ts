import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn
} from "typeorm";

export type InvoiceStatus = "PENDING" | "PAID" | "OVERDUE";

@Entity({ name: "invoices" })
export class Invoice {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  contractId!: number;

  @Column({ type: "date" })
  issueDate!: string;

  @Column({ type: "date" })
  dueDate!: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount!: string;

  @Column({ type: "varchar", length: 20, default: "PENDING" })
  status!: InvoiceStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

