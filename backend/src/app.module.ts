import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { HealthModule } from './modules/health/health.module';
import { CustomersModule } from './modules/customers/customers.module';
import { BackupModule } from './modules/backup/backup.module';
import { QueuesModule } from './shared/queues/queues.module';
import { DatabaseModule } from './shared/database/database.module';
import { SeedModule } from './shared/database/seed.module';
import { InitialSchema1730000000000 } from './shared/database/migrations/1730000000000-InitialSchema';
import { CustomerManagementMonitoring1740000000000 } from './shared/database/migrations/1740000000000-CustomerManagementMonitoring';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST ?? 'localhost',
      port: Number(process.env.DATABASE_PORT ?? 5432),
      username: process.env.DATABASE_USER ?? 'gestao',
      password: process.env.DATABASE_PASSWORD ?? 'gestao_secret',
      database: process.env.DATABASE_NAME ?? 'gestao_backup',
      autoLoadEntities: true,
      synchronize: false,
      migrations: [InitialSchema1730000000000, CustomerManagementMonitoring1740000000000],
      migrationsRun: true,
    }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST ?? 'localhost',
        port: Number(process.env.REDIS_PORT ?? 6379),
      },
    }),
    DatabaseModule,
    SeedModule,
    QueuesModule,
    HealthModule,
    TenantsModule,
    CustomersModule,
    BackupModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
