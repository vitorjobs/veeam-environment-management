import { Module } from '@nestjs/common';
import { SeedService } from './seed.service';
import { TenantsModule } from '../../modules/tenants/tenants.module';
import { UsersModule } from '../../modules/users/users.module';
import { CustomersModule } from '../../modules/customers/customers.module';

@Module({
  imports: [TenantsModule, UsersModule, CustomersModule],
  providers: [SeedService],
})
export class SeedModule {}
