import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { CustomerCriticality } from '../enums/customer-criticality.enum';
import { ServiceWindow } from '../enums/service-window.enum';
import { CustomerContract } from './customer-contract.entity';
import { CustomerSla } from './customer-sla.entity';
import { CriticalAsset } from './critical-asset.entity';
import { CustomerMonitoring } from './customer-monitoring.entity';

@Entity('customers')
@Index(['tenantId', 'name'], { unique: true })
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant!: Tenant;

  @Column({ length: 160 })
  name!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  segment!: string | null;

  @Column({
    type: 'enum',
    enum: CustomerCriticality,
    enumName: 'customer_criticality_enum',
    default: CustomerCriticality.MEDIUM,
  })
  criticality!: CustomerCriticality;

  @Column({
    name: 'service_window',
    type: 'enum',
    enum: ServiceWindow,
    enumName: 'service_window_enum',
    default: ServiceWindow.EIGHT_BY_FIVE,
  })
  serviceWindow!: ServiceWindow;

  @Column({ name: 'differentiated_service', default: false })
  differentiatedService!: boolean;

  @Column({ name: 'has_service_catalog', default: false })
  hasServiceCatalog!: boolean;

  @Column({ name: 'has_priority_matrix', default: false })
  hasPriorityMatrix!: boolean;

  @Column({ name: 'has_official_severity', default: false })
  hasOfficialSeverity!: boolean;

  @Column({ name: 'monthly_reports', default: false })
  monthlyReports!: boolean;

  @Column({ name: 'periodic_meetings', default: false })
  periodicMeetings!: boolean;

  @Column({ name: 'sla_measurement_method', type: 'varchar', length: 240, nullable: true })
  slaMeasurementMethod!: string | null;

  @Column({ name: 'sla_validator', type: 'varchar', length: 160, nullable: true })
  slaValidator!: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  metadata!: Record<string, unknown>;

  @OneToMany(() => CustomerContract, (contract) => contract.customer)
  contracts!: CustomerContract[];

  @OneToMany(() => CustomerSla, (sla) => sla.customer)
  slas!: CustomerSla[];

  @OneToMany(() => CriticalAsset, (asset) => asset.customer)
  criticalAssets!: CriticalAsset[];

  @OneToMany(() => CustomerMonitoring, (monitoring) => monitoring.customer)
  monitorings!: CustomerMonitoring[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
