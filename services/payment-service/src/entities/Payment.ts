import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn
} from "typeorm";

export type PaymentStatus = "RECORDED" | "RECONCILED";

@Entity({ name: "payments" })
export class Payment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  invoiceId!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount!: string;

  @Column({ type: "date" })
  paymentDate!: string;

  @Column({ nullable: true })
  method?: string;

  @Column({ type: "varchar", length: 20, default: "RECORDED" })
  status!: PaymentStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

