import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Tenant } from '../../modules/tenants/entities/tenant.entity';
import { User } from '../../modules/users/entities/user.entity';
import { Customer } from '../../modules/customers/entities/customer.entity';
import { CustomerContract } from '../../modules/customers/entities/customer-contract.entity';
import { CustomerSla } from '../../modules/customers/entities/customer-sla.entity';
import { CriticalAsset } from '../../modules/customers/entities/critical-asset.entity';
import { CustomerMonitoring } from '../../modules/customers/entities/customer-monitoring.entity';
import { InitialSchema1730000000000 } from './migrations/1730000000000-InitialSchema';
import { CustomerManagementMonitoring1740000000000 } from './migrations/1740000000000-CustomerManagementMonitoring';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 5432),
  username: process.env.DATABASE_USER ?? 'gestao',
  password: process.env.DATABASE_PASSWORD ?? 'gestao_secret',
  database: process.env.DATABASE_NAME ?? 'gestao_backup',
  entities: [Tenant, User, Customer, CustomerContract, CustomerSla, CriticalAsset, CustomerMonitoring],
  migrations: [InitialSchema1730000000000, CustomerManagementMonitoring1740000000000],
  synchronize: false,
});

export default AppDataSource;
