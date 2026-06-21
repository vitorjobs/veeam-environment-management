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
import { Tenant } from '../../tenants/entities/tenant.entity';
import { MonitoringIntegrationType } from '../enums/monitoring-integration-type.enum';
import { MonitoringStatus } from '../enums/monitoring-status.enum';
import { Customer } from './customer.entity';

@Entity('customer_monitorings')
@Index(['tenantId', 'customerId', 'type'])
export class CustomerMonitoring {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant!: Tenant;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => Customer, (customer) => customer.monitorings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer!: Customer;

  @Column({
    type: 'enum',
    enum: MonitoringIntegrationType,
    enumName: 'monitoring_integration_type_enum',
  })
  type!: MonitoringIntegrationType;

  @Column({ length: 160 })
  name!: string;

  @Column({ length: 260 })
  endpoint!: string;

  @Column({ name: 'api_version', type: 'varchar', length: 40, nullable: true })
  apiVersion!: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  username!: string | null;

  @Column({ name: 'credential_secret', type: 'text', nullable: true })
  credentialSecret!: string | null;

  @Column({ name: 'credential_preview', type: 'varchar', length: 160, nullable: true })
  credentialPreview!: string | null;

  @Column({
    type: 'enum',
    enum: MonitoringStatus,
    enumName: 'monitoring_status_enum',
    default: MonitoringStatus.MOCK,
  })
  status!: MonitoringStatus;

  @Column({ name: 'mock_mode', default: true })
  mockMode!: boolean;

  @Column({ name: 'enabled', default: true })
  enabled!: boolean;

  @Column({ name: 'collection_interval_minutes', type: 'int', default: 30 })
  collectionIntervalMinutes!: number;

  @Column({ name: 'last_tested_at', type: 'timestamp', nullable: true })
  lastTestedAt!: Date | null;

  @Column({ name: 'last_sync_at', type: 'timestamp', nullable: true })
  lastSyncAt!: Date | null;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  metadata!: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
