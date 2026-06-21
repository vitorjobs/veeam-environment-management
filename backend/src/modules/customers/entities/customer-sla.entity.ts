import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { CustomerCriticality } from '../enums/customer-criticality.enum';
import { ServiceWindow } from '../enums/service-window.enum';
import { Customer } from './customer.entity';
import { CustomerContract } from './customer-contract.entity';

@Entity('customer_slas')
@Index(['customerId', 'severity', 'serviceType'])
export class CustomerSla {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => Customer, (customer) => customer.slas, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer!: Customer;

  @Column({ name: 'contract_id', type: 'uuid', nullable: true })
  contractId!: string | null;

  @ManyToOne(() => CustomerContract, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contract_id' })
  contract!: CustomerContract | null;

  @Column({
    type: 'enum',
    enum: CustomerCriticality,
    enumName: 'customer_criticality_enum',
  })
  severity!: CustomerCriticality;

  @Column({ name: 'service_type', length: 120 })
  serviceType!: string;

  @Column({ name: 'response_minutes', type: 'int', nullable: true })
  responseMinutes!: number | null;

  @Column({ name: 'resolution_minutes', type: 'int', nullable: true })
  resolutionMinutes!: number | null;

  @Column({ name: 'rpo_minutes', type: 'int', nullable: true })
  rpoMinutes!: number | null;

  @Column({ name: 'rto_minutes', type: 'int', nullable: true })
  rtoMinutes!: number | null;

  @Column({
    name: 'business_hours',
    type: 'enum',
    enum: ServiceWindow,
    enumName: 'service_window_enum',
    default: ServiceWindow.EIGHT_BY_FIVE,
  })
  businessHours!: ServiceWindow;

  @Column({ name: 'is_sensitive', default: false })
  isSensitive!: boolean;

  @Column({ name: 'measurement_notes', type: 'varchar', length: 240, nullable: true })
  measurementNotes!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
