import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TenantsService } from '../../modules/tenants/tenants.service';
import { UsersService } from '../../modules/users/users.service';
import { CustomersService } from '../../modules/customers/customers.service';
import { UserRole } from '../enums/user-role.enum';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly tenantsService: TenantsService,
    private readonly usersService: UsersService,
    private readonly customersService: CustomersService,
  ) {}

  async onModuleInit() {
    const tenantSlug = 'operacao-backup';
    const email = this.configService.get<string>('SEED_USER_EMAIL', 'analista@gestao.local').toLowerCase();

    let tenant = await this.tenantsService.findBySlug(tenantSlug);

    if (!tenant) {
      tenant = await this.tenantsService.create(
        this.configService.get<string>('SEED_TENANT_NAME', 'Operacao Backup'),
        tenantSlug,
      );
      this.logger.log(`Tenant seed criado: ${tenant.name}`);
    }

    const existingUser = await this.usersService.findByEmail(email);

    if (!existingUser) {
      await this.usersService.create({
        name: this.configService.get<string>('SEED_USER_NAME', 'Analista Backup'),
        email,
        password: this.configService.get<string>('SEED_USER_PASSWORD', 'Analista@123'),
        role: UserRole.ANALISTA_BACKUP,
        tenantId: tenant.id,
      });
      this.logger.log(`Usuario seed criado: ${email}`);
    }

    await this.customersService.seedDemoData(tenant.id);
  }
}
