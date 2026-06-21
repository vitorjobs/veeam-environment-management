import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { CreateCriticalAssetDto } from './dto/create-critical-asset.dto';
import { CreateCustomerContractDto } from './dto/create-customer-contract.dto';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CreateCustomerMonitoringDto } from './dto/create-customer-monitoring.dto';
import { CreateCustomerSlaDto } from './dto/create-customer-sla.dto';
import { UpdateCriticalAssetDto } from './dto/update-critical-asset.dto';
import { UpdateCustomerContractDto } from './dto/update-customer-contract.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { UpdateCustomerMonitoringDto } from './dto/update-customer-monitoring.dto';
import { UpdateCustomerSlaDto } from './dto/update-customer-sla.dto';
import { CustomersService } from './customers.service';

@ApiTags('Clientes e Monitoramento')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar clientes com contratos, SLAs, ativos e monitoramentos' })
  list(@Request() req: { user: User }) {
    return this.customersService.list(req.user.tenantId);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastrar cliente da operacao' })
  create(@Request() req: { user: User }, @Body() dto: CreateCustomerDto) {
    return this.customersService.create(req.user.tenantId, dto);
  }

  @Get('management-overview')
  @ApiOperation({ summary: 'Mapa inicial da operacao, dashboards e matrizes de gestao' })
  managementOverview(@Request() req: { user: User }) {
    return this.customersService.getManagementOverview(req.user.tenantId);
  }

  @Get(':customerId')
  @ApiOperation({ summary: 'Obter perfil individual do cliente' })
  getOne(@Request() req: { user: User }, @Param('customerId') customerId: string) {
    return this.customersService.getOne(req.user.tenantId, customerId);
  }

  @Patch(':customerId')
  @ApiOperation({ summary: 'Atualizar cliente da operacao' })
  update(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customersService.update(req.user.tenantId, customerId, dto);
  }

  @Delete(':customerId')
  @ApiOperation({ summary: 'Remover cliente da operacao' })
  remove(@Request() req: { user: User }, @Param('customerId') customerId: string) {
    return this.customersService.remove(req.user.tenantId, customerId);
  }

  @Get(':customerId/management-overview')
  @ApiOperation({ summary: 'Dashboards e matrizes de gestao de um cliente' })
  customerManagementOverview(@Request() req: { user: User }, @Param('customerId') customerId: string) {
    return this.customersService.getCustomerManagementOverview(req.user.tenantId, customerId);
  }

  @Post(':customerId/contracts')
  @ApiOperation({ summary: 'Cadastrar contrato do cliente' })
  createContract(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Body() dto: CreateCustomerContractDto,
  ) {
    return this.customersService.createContract(req.user.tenantId, customerId, dto);
  }

  @Patch(':customerId/contracts/:contractId')
  @ApiOperation({ summary: 'Atualizar contrato do cliente' })
  updateContract(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('contractId') contractId: string,
    @Body() dto: UpdateCustomerContractDto,
  ) {
    return this.customersService.updateContract(req.user.tenantId, customerId, contractId, dto);
  }

  @Delete(':customerId/contracts/:contractId')
  @ApiOperation({ summary: 'Remover contrato do cliente' })
  removeContract(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('contractId') contractId: string,
  ) {
    return this.customersService.removeContract(req.user.tenantId, customerId, contractId);
  }

  @Post(':customerId/slas')
  @ApiOperation({ summary: 'Cadastrar SLA/RPO/RTO do cliente' })
  createSla(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Body() dto: CreateCustomerSlaDto,
  ) {
    return this.customersService.createSla(req.user.tenantId, customerId, dto);
  }

  @Patch(':customerId/slas/:slaId')
  @ApiOperation({ summary: 'Atualizar SLA/RPO/RTO do cliente' })
  updateSla(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('slaId') slaId: string,
    @Body() dto: UpdateCustomerSlaDto,
  ) {
    return this.customersService.updateSla(req.user.tenantId, customerId, slaId, dto);
  }

  @Delete(':customerId/slas/:slaId')
  @ApiOperation({ summary: 'Remover SLA/RPO/RTO do cliente' })
  removeSla(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('slaId') slaId: string,
  ) {
    return this.customersService.removeSla(req.user.tenantId, customerId, slaId);
  }

  @Post(':customerId/assets')
  @ApiOperation({ summary: 'Cadastrar ativo critico do cliente' })
  createAsset(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Body() dto: CreateCriticalAssetDto,
  ) {
    return this.customersService.createAsset(req.user.tenantId, customerId, dto);
  }

  @Patch(':customerId/assets/:assetId')
  @ApiOperation({ summary: 'Atualizar ativo critico do cliente' })
  updateAsset(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('assetId') assetId: string,
    @Body() dto: UpdateCriticalAssetDto,
  ) {
    return this.customersService.updateAsset(req.user.tenantId, customerId, assetId, dto);
  }

  @Delete(':customerId/assets/:assetId')
  @ApiOperation({ summary: 'Remover ativo critico do cliente' })
  removeAsset(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('assetId') assetId: string,
  ) {
    return this.customersService.removeAsset(req.user.tenantId, customerId, assetId);
  }

  @Post(':customerId/monitorings')
  @ApiOperation({ summary: 'Cadastrar novo monitoramento Veeam por cliente' })
  createMonitoring(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Body() dto: CreateCustomerMonitoringDto,
  ) {
    return this.customersService.createMonitoring(req.user.tenantId, customerId, dto);
  }

  @Patch(':customerId/monitorings/:monitoringId')
  @ApiOperation({ summary: 'Atualizar monitoramento Veeam do cliente' })
  updateMonitoring(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('monitoringId') monitoringId: string,
    @Body() dto: UpdateCustomerMonitoringDto,
  ) {
    return this.customersService.updateMonitoring(req.user.tenantId, customerId, monitoringId, dto);
  }

  @Delete(':customerId/monitorings/:monitoringId')
  @ApiOperation({ summary: 'Remover monitoramento Veeam do cliente' })
  removeMonitoring(
    @Request() req: { user: User },
    @Param('customerId') customerId: string,
    @Param('monitoringId') monitoringId: string,
  ) {
    return this.customersService.removeMonitoring(req.user.tenantId, customerId, monitoringId);
  }
}
