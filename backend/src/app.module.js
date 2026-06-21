"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const bullmq_1 = require("@nestjs/bullmq");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const tenants_module_1 = require("./modules/tenants/tenants.module");
const health_module_1 = require("./modules/health/health.module");
const queues_module_1 = require("./shared/queues/queues.module");
const database_module_1 = require("./shared/database/database.module");
const seed_module_1 = require("./shared/database/seed.module");
const _1730000000000_InitialSchema_1 = require("./shared/database/migrations/1730000000000-InitialSchema");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                host: process.env.DATABASE_HOST ?? 'localhost',
                port: Number(process.env.DATABASE_PORT ?? 5432),
                username: process.env.DATABASE_USER ?? 'gestao',
                password: process.env.DATABASE_PASSWORD ?? 'gestao_secret',
                database: process.env.DATABASE_NAME ?? 'gestao_backup',
                autoLoadEntities: true,
                synchronize: false,
                migrations: [_1730000000000_InitialSchema_1.InitialSchema1730000000000],
                migrationsRun: true,
            }),
            bullmq_1.BullModule.forRoot({
                connection: {
                    host: process.env.REDIS_HOST ?? 'localhost',
                    port: Number(process.env.REDIS_PORT ?? 6379),
                },
            }),
            database_module_1.DatabaseModule,
            seed_module_1.SeedModule,
            queues_module_1.QueuesModule,
            health_module_1.HealthModule,
            tenants_module_1.TenantsModule,
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
        ],
    })
], AppModule);
