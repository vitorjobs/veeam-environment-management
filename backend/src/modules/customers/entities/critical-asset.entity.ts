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
import { Customer } from './customer.entity';

@Entity('critical_assets')
@Index(['customerId', 'name'], { unique: true })
export class CriticalAsset {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => Customer, (customer) => customer.criticalAssets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer!: Customer;

  @Column({ length: 160 })
  name!: string;

  @Column({ name: 'asset_type', length: 80 })
  assetType!: string;

  @Column({ name: 'service_name', length: 120 })
  serviceName!: string;

  @Column({
    type: 'enum',
    enum: CustomerCriticality,
    enumName: 'customer_criticality_enum',
    default: CustomerCriticality.MEDIUM,
  })
  criticality!: CustomerCriticality;

  @Column({ name: 'rpo_minutes', type: 'int', nullable: true })
  rpoMinutes!: number | null;

  @Column({ name: 'rto_minutes', type: 'int', nullable: true })
  rtoMinutes!: number | null;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  metadata!: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
