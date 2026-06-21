"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const tenant_entity_1 = require("../../modules/tenants/entities/tenant.entity");
const user_entity_1 = require("../../modules/users/entities/user.entity");
const _1730000000000_InitialSchema_1 = require("./migrations/1730000000000-InitialSchema");
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: Number(process.env.DATABASE_PORT ?? 5432),
    username: process.env.DATABASE_USER ?? 'gestao',
    password: process.env.DATABASE_PASSWORD ?? 'gestao_secret',
    database: process.env.DATABASE_NAME ?? 'gestao_backup',
    entities: [tenant_entity_1.Tenant, user_entity_1.User],
    migrations: [_1730000000000_InitialSchema_1.InitialSchema1730000000000],
    synchronize: false,
});
exports.default = exports.AppDataSource;
