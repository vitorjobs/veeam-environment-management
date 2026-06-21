import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CredentialVaultService } from '../../shared/security/credential-vault.service';
import { VeeamOneConnector } from '../connectors/veeam-one/veeam-one.connector';
import { VeeamVbrConnector } from '../connectors/veeam-vbr/veeam-vbr.connector';
import { CriticalAsset } from './entities/critical-asset.entity';
import { CustomerContract } from './entities/customer-contract.entity';
import { CustomerMonitoring } from './entities/customer-monitoring.entity';
import { CustomerSla } from './entities/customer-sla.entity';
import { Customer } from './entities/customer.entity';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Customer,
      CustomerContract,
      CustomerSla,
      CriticalAsset,
      CustomerMonitoring,
    ]),
  ],
  controllers: [CustomersController],
  providers: [CustomersService, CredentialVaultService, VeeamVbrConnector, VeeamOneConnector],
  exports: [CustomersService, TypeOrmModule],
})
export class CustomersModule {}
