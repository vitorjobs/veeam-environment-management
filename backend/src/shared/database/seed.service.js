"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const tenants_service_1 = require("../../modules/tenants/tenants.service");
const users_service_1 = require("../../modules/users/users.service");
const user_role_enum_1 = require("../enums/user-role.enum");
let SeedService = SeedService_1 = class SeedService {
    constructor(configService, tenantsService, usersService) {
        this.configService = configService;
        this.tenantsService = tenantsService;
        this.usersService = usersService;
        this.logger = new common_1.Logger(SeedService_1.name);
    }
    async onModuleInit() {
        const tenantSlug = 'operacao-backup';
        const email = this.configService.get('SEED_USER_EMAIL', 'analista@gestao.local').toLowerCase();
        let tenant = await this.tenantsService.findBySlug(tenantSlug);
        if (!tenant) {
            tenant = await this.tenantsService.create(this.configService.get('SEED_TENANT_NAME', 'Operacao Backup'), tenantSlug);
            this.logger.log(`Tenant seed criado: ${tenant.name}`);
        }
        const existingUser = await this.usersService.findByEmail(email);
        if (!existingUser) {
            await this.usersService.create({
                name: this.configService.get('SEED_USER_NAME', 'Analista Backup'),
                email,
                password: this.configService.get('SEED_USER_PASSWORD', 'Analista@123'),
                role: user_role_enum_1.UserRole.ANALISTA_BACKUP,
                tenantId: tenant.id,
            });
            this.logger.log(`Usuario seed criado: ${email}`);
        }
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        tenants_service_1.TenantsService,
        users_service_1.UsersService])
], SeedService);
