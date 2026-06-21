import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CredentialVaultService } from '../../shared/security/credential-vault.service';
import { VeeamOneConnector } from '../connectors/veeam-one/veeam-one.connector';
import { VeeamVbrConnector } from '../connectors/veeam-vbr/veeam-vbr.connector';
import { BackupConnectorTestResult } from '../connectors/base/backup-connector.interface';
import { CreateCriticalAssetDto } from './dto/create-critical-asset.dto';
import { CreateCustomerContractDto } from './dto/create-customer-contract.dto';
import { CreateCustomerDto } from './dto/create-customer.dto';
import {
  CreateCustomerMonitoringDto,
  VeeamEndpointCredentialsDto,
} from './dto/create-customer-monitoring.dto';
import { CreateCustomerSlaDto } from './dto/create-customer-sla.dto';
import { UpdateCriticalAssetDto } from './dto/update-critical-asset.dto';
import { UpdateCustomerContractDto } from './dto/update-customer-contract.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { UpdateCustomerMonitoringDto } from './dto/update-customer-monitoring.dto';
import { UpdateCustomerSlaDto } from './dto/update-customer-sla.dto';
import { CriticalAsset } from './entities/critical-asset.entity';
import { CustomerContract } from './entities/customer-contract.entity';
import { CustomerMonitoring } from './entities/customer-monitoring.entity';
import { CustomerSla } from './entities/customer-sla.entity';
import { Customer } from './entities/customer.entity';
import { CustomerCriticality } from './enums/customer-criticality.enum';
import { MonitoringIntegrationType } from './enums/monitoring-integration-type.enum';
import { MonitoringStatus } from './enums/monitoring-status.enum';
import { ServiceWindow } from './enums/service-window.enum';

type CustomerStats = {
  tickets: number;
  criticalIncidents: number;
  recurrentProblems: number;
  preventiveActions: number;
  reactiveActions: number;
  bsr: number;
  mttrMinutes: number;
};

type SeverityProfile = {
  responseMinutes: number;
  resolutionMinutes: number;
  rpoMinutes: number;
  rtoMinutes: number;
};

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customersRepository: Repository<Customer>,
    @InjectRepository(CustomerContract)
    private readonly contractsRepository: Repository<CustomerContract>,
    @InjectRepository(CustomerSla)
    private readonly slasRepository: Repository<CustomerSla>,
    @InjectRepository(CriticalAsset)
    private readonly assetsRepository: Repository<CriticalAsset>,
    @InjectRepository(CustomerMonitoring)
    private readonly monitoringsRepository: Repository<CustomerMonitoring>,
    private readonly credentialVault: CredentialVaultService,
    private readonly vbrConnector: VeeamVbrConnector,
    private readonly oneConnector: VeeamOneConnector,
  ) {}

  async list(tenantId: string) {
    const customers = await this.findDetailedCustomers(tenantId);
    return customers.map((customer, index) => this.mapCustomer(customer, index));
  }

  async create(tenantId: string, dto: CreateCustomerDto) {
    const customer = this.customersRepository.create({
      tenantId,
      name: dto.name.trim(),
      segment: dto.segment?.trim() ?? null,
      criticality: dto.criticality ?? CustomerCriticality.MEDIUM,
      serviceWindow: dto.serviceWindow ?? ServiceWindow.EIGHT_BY_FIVE,
      differentiatedService: dto.differentiatedService ?? false,
      hasServiceCatalog: dto.hasServiceCatalog ?? false,
      hasPriorityMatrix: dto.hasPriorityMatrix ?? false,
      hasOfficialSeverity: dto.hasOfficialSeverity ?? false,
      monthlyReports: dto.monthlyReports ?? false,
      periodicMeetings: dto.periodicMeetings ?? false,
      slaMeasurementMethod:
        dto.slaMeasurementMethod?.trim() ?? 'Cadastro contratual + evidencias de backup',
      slaValidator: dto.slaValidator?.trim() ?? 'Gestao de Operacao',
      metadata: {},
    });

    const saved = await this.customersRepository.save(customer);
    return this.getOne(tenantId, saved.id);
  }

  async getOne(tenantId: string, customerId: string) {
    const customer = await this.findDetailedCustomer(tenantId, customerId);
    return this.mapCustomer(customer, 0);
  }

  async update(tenantId: string, customerId: string, dto: UpdateCustomerDto) {
    const customer = await this.findCustomerOrFail(tenantId, customerId);

    if (dto.name !== undefined) customer.name = dto.name.trim();
    if (dto.segment !== undefined) customer.segment = dto.segment?.trim() || null;
    if (dto.criticality !== undefined) customer.criticality = dto.criticality;
    if (dto.serviceWindow !== undefined) customer.serviceWindow = dto.serviceWindow;
    if (dto.differentiatedService !== undefined) {
      customer.differentiatedService = dto.differentiatedService;
    }
    if (dto.hasServiceCatalog !== undefined) customer.hasServiceCatalog = dto.hasServiceCatalog;
    if (dto.hasPriorityMatrix !== undefined) customer.hasPriorityMatrix = dto.hasPriorityMatrix;
    if (dto.hasOfficialSeverity !== undefined) {
      customer.hasOfficialSeverity = dto.hasOfficialSeverity;
    }
    if (dto.monthlyReports !== undefined) customer.monthlyReports = dto.monthlyReports;
    if (dto.periodicMeetings !== undefined) customer.periodicMeetings = dto.periodicMeetings;
    if (dto.slaMeasurementMethod !== undefined) {
      customer.slaMeasurementMethod = dto.slaMeasurementMethod?.trim() || null;
    }
    if (dto.slaValidator !== undefined) {
      customer.slaValidator = dto.slaValidator?.trim() || null;
    }

    await this.customersRepository.save(customer);
    return this.getOne(tenantId, customerId);
  }

  async remove(tenantId: string, customerId: string) {
    const customer = await this.findCustomerOrFail(tenantId, customerId);
    await this.customersRepository.remove(customer);
    return { id: customerId, removed: true };
  }

  async createContract(tenantId: string, customerId: string, dto: CreateCustomerContractDto) {
    await this.findCustomerOrFail(tenantId, customerId);

    const contract = this.contractsRepository.create({
      customerId,
      name: dto.name.trim(),
      serviceScope: dto.serviceScope?.trim() || null,
      startDate: dto.startDate,
      endDate: dto.endDate ?? null,
      hasPenalty: dto.hasPenalty ?? false,
      penaltyNotes: dto.penaltyNotes?.trim() || null,
      isActive: dto.isActive ?? true,
    });

    return this.contractsRepository.save(contract);
  }

  async updateContract(
    tenantId: string,
    customerId: string,
    contractId: string,
    dto: UpdateCustomerContractDto,
  ) {
    await this.findCustomerOrFail(tenantId, customerId);
    const contract = await this.findContractOrFail(customerId, contractId);

    if (dto.name !== undefined) contract.name = dto.name.trim();
    if (dto.serviceScope !== undefined) contract.serviceScope = dto.serviceScope?.trim() || null;
    if (dto.startDate !== undefined) contract.startDate = dto.startDate;
    if (dto.endDate !== undefined) contract.endDate = dto.endDate ?? null;
    if (dto.hasPenalty !== undefined) contract.hasPenalty = dto.hasPenalty;
    if (dto.penaltyNotes !== undefined) contract.penaltyNotes = dto.penaltyNotes?.trim() || null;
    if (dto.isActive !== undefined) contract.isActive = dto.isActive;

    return this.contractsRepository.save(contract);
  }

  async removeContract(tenantId: string, customerId: string, contractId: string) {
    await this.findCustomerOrFail(tenantId, customerId);
    const contract = await this.findContractOrFail(customerId, contractId);
    await this.contractsRepository.remove(contract);
    return { id: contractId, removed: true };
  }

  async createSla(tenantId: string, customerId: string, dto: CreateCustomerSlaDto) {
    const customer = await this.findCustomerOrFail(tenantId, customerId);
    const contractId = await this.normalizeContractId(customerId, dto.contractId);

    const sla = this.slasRepository.create({
      customerId,
      contractId,
      severity: dto.severity,
      serviceType: dto.serviceType.trim(),
      responseMinutes: dto.responseMinutes ?? null,
      resolutionMinutes: dto.resolutionMinutes ?? null,
      rpoMinutes: dto.rpoMinutes ?? null,
      rtoMinutes: dto.rtoMinutes ?? null,
      businessHours: dto.businessHours ?? customer.serviceWindow,
      isSensitive: dto.isSensitive ?? dto.severity === CustomerCriticality.CRITICAL,
      measurementNotes: dto.measurementNotes?.trim() || null,
    });

    return this.slasRepository.save(sla);
  }

  async updateSla(tenantId: string, customerId: string, slaId: string, dto: UpdateCustomerSlaDto) {
    await this.findCustomerOrFail(tenantId, customerId);
    const sla = await this.findSlaOrFail(customerId, slaId);

    if (dto.contractId !== undefined) {
      sla.contractId = await this.normalizeContractId(customerId, dto.contractId);
    }
    if (dto.severity !== undefined) sla.severity = dto.severity;
    if (dto.serviceType !== undefined) sla.serviceType = dto.serviceType.trim();
    if (dto.responseMinutes !== undefined) sla.responseMinutes = dto.responseMinutes ?? null;
    if (dto.resolutionMinutes !== undefined) {
      sla.resolutionMinutes = dto.resolutionMinutes ?? null;
    }
    if (dto.rpoMinutes !== undefined) sla.rpoMinutes = dto.rpoMinutes ?? null;
    if (dto.rtoMinutes !== undefined) sla.rtoMinutes = dto.rtoMinutes ?? null;
    if (dto.businessHours !== undefined) sla.businessHours = dto.businessHours;
    if (dto.isSensitive !== undefined) sla.isSensitive = dto.isSensitive;
    if (dto.measurementNotes !== undefined) {
      sla.measurementNotes = dto.measurementNotes?.trim() || null;
    }

    return this.slasRepository.save(sla);
  }

  async removeSla(tenantId: string, customerId: string, slaId: string) {
    await this.findCustomerOrFail(tenantId, customerId);
    const sla = await this.findSlaOrFail(customerId, slaId);
    await this.slasRepository.remove(sla);
    return { id: slaId, removed: true };
  }

  async createAsset(tenantId: string, customerId: string, dto: CreateCriticalAssetDto) {
    await this.findCustomerOrFail(tenantId, customerId);

    const asset = this.assetsRepository.create({
      customerId,
      name: dto.name.trim(),
      assetType: dto.assetType.trim(),
      serviceName: dto.serviceName.trim(),
      criticality: dto.criticality ?? CustomerCriticality.MEDIUM,
      rpoMinutes: dto.rpoMinutes ?? null,
      rtoMinutes: dto.rtoMinutes ?? null,
      metadata: {},
    });

    return this.assetsRepository.save(asset);
  }

  async updateAsset(
    tenantId: string,
    customerId: string,
    assetId: string,
    dto: UpdateCriticalAssetDto,
  ) {
    await this.findCustomerOrFail(tenantId, customerId);
    const asset = await this.findAssetOrFail(customerId, assetId);

    if (dto.name !== undefined) asset.name = dto.name.trim();
    if (dto.assetType !== undefined) asset.assetType = dto.assetType.trim();
    if (dto.serviceName !== undefined) asset.serviceName = dto.serviceName.trim();
    if (dto.criticality !== undefined) asset.criticality = dto.criticality;
    if (dto.rpoMinutes !== undefined) asset.rpoMinutes = dto.rpoMinutes ?? null;
    if (dto.rtoMinutes !== undefined) asset.rtoMinutes = dto.rtoMinutes ?? null;

    return this.assetsRepository.save(asset);
  }

  async removeAsset(tenantId: string, customerId: string, assetId: string) {
    await this.findCustomerOrFail(tenantId, customerId);
    const asset = await this.findAssetOrFail(customerId, assetId);
    await this.assetsRepository.remove(asset);
    return { id: assetId, removed: true };
  }

  async createMonitoring(tenantId: string, customerId: string, dto: CreateCustomerMonitoringDto) {
    const customer = await this.customersRepository.findOne({
      where: { id: customerId, tenantId },
    });

    if (!customer) {
      throw new NotFoundException('Cliente nao encontrado para este tenant.');
    }

    const requested = [
      {
        type: MonitoringIntegrationType.VEEAM_VBR,
        endpoint: dto.vbr,
      },
      {
        type: MonitoringIntegrationType.VEEAM_ONE,
        endpoint: dto.one,
      },
    ].filter((item) => this.hasEndpoint(item.endpoint));

    if (requested.length === 0) {
      throw new BadRequestException('Informe ao menos uma URL ou IP de Veeam VBR ou Veeam ONE.');
    }

    const created: CustomerMonitoring[] = [];
    const testResults: BackupConnectorTestResult[] = [];

    for (const item of requested) {
      const endpoint = this.normalizeEndpoint(item.endpoint);
      const mockMode = dto.mockMode ?? true;
      const result =
        item.type === MonitoringIntegrationType.VEEAM_VBR
          ? await this.vbrConnector.testConnection({
              endpoint,
              username: item.endpoint?.username,
              password: item.endpoint?.password,
              apiVersion: item.endpoint?.apiVersion ?? '1.3-rev1',
              mockMode,
            })
          : await this.oneConnector.testConnection({
              endpoint,
              username: item.endpoint?.username,
              password: item.endpoint?.password,
              mockMode,
            });

      const monitoring = this.monitoringsRepository.create({
        tenantId,
        customerId,
        type: item.type,
        name: this.buildMonitoringName(customer.name, dto.name, item.type),
        endpoint,
        apiVersion:
          item.type === MonitoringIntegrationType.VEEAM_VBR
            ? item.endpoint?.apiVersion ?? '1.3-rev1'
            : item.endpoint?.apiVersion ?? null,
        username: item.endpoint?.username?.trim() ?? null,
        credentialSecret: item.endpoint?.password
          ? this.credentialVault.encrypt(item.endpoint.password)
          : null,
        credentialPreview: this.credentialVault.mask(item.endpoint?.username, endpoint),
        status: mockMode ? MonitoringStatus.MOCK : result.ok ? MonitoringStatus.CONNECTED : MonitoringStatus.FAILED,
        mockMode,
        enabled: true,
        collectionIntervalMinutes: dto.collectionIntervalMinutes ?? 30,
        lastTestedAt: new Date(result.checkedAt),
        metadata: {
          testMessage: result.message,
          source: result.source,
          mode: result.mode,
        },
      });

      created.push(await this.monitoringsRepository.save(monitoring));
      testResults.push(result);
    }

    return {
      customerId,
      monitorings: created.map((monitoring) => this.mapMonitoring(monitoring)),
      testResults,
    };
  }

  async updateMonitoring(
    tenantId: string,
    customerId: string,
    monitoringId: string,
    dto: UpdateCustomerMonitoringDto,
  ) {
    await this.findCustomerOrFail(tenantId, customerId);
    const monitoring = await this.findMonitoringOrFail(tenantId, customerId, monitoringId);

    if (dto.name !== undefined) monitoring.name = dto.name.trim();
    if (dto.endpoint !== undefined) monitoring.endpoint = dto.endpoint.trim();
    if (dto.username !== undefined) monitoring.username = dto.username?.trim() || null;
    if (dto.apiVersion !== undefined) monitoring.apiVersion = dto.apiVersion?.trim() || null;
    if (dto.enabled !== undefined) monitoring.enabled = dto.enabled;
    if (dto.collectionIntervalMinutes !== undefined) {
      monitoring.collectionIntervalMinutes = dto.collectionIntervalMinutes;
    }
    if (dto.password !== undefined) {
      monitoring.credentialSecret = dto.password ? this.credentialVault.encrypt(dto.password) : null;
    }
    if (dto.endpoint !== undefined || dto.username !== undefined || dto.password !== undefined) {
      monitoring.credentialPreview = this.credentialVault.mask(
        monitoring.username,
        monitoring.endpoint,
      );
    }
    if (dto.mockMode !== undefined) monitoring.mockMode = dto.mockMode;

    const password = dto.password ?? this.readStoredPassword(monitoring);
    const testResult =
      monitoring.type === MonitoringIntegrationType.VEEAM_VBR
        ? await this.vbrConnector.testConnection({
            endpoint: monitoring.endpoint,
            username: monitoring.username,
            password,
            apiVersion: monitoring.apiVersion ?? '1.3-rev1',
            mockMode: monitoring.mockMode,
          })
        : await this.oneConnector.testConnection({
            endpoint: monitoring.endpoint,
            username: monitoring.username,
            password,
            mockMode: monitoring.mockMode,
          });

    monitoring.lastTestedAt = new Date(testResult.checkedAt);
    monitoring.status = monitoring.mockMode
      ? MonitoringStatus.MOCK
      : testResult.ok
        ? MonitoringStatus.CONNECTED
        : MonitoringStatus.FAILED;
    monitoring.metadata = {
      ...monitoring.metadata,
      testMessage: testResult.message,
      source: testResult.source,
      mode: testResult.mode,
    };

    const saved = await this.monitoringsRepository.save(monitoring);
    return {
      monitoring: this.mapMonitoring(saved),
      testResult,
    };
  }

  async removeMonitoring(tenantId: string, customerId: string, monitoringId: string) {
    await this.findCustomerOrFail(tenantId, customerId);
    const monitoring = await this.findMonitoringOrFail(tenantId, customerId, monitoringId);
    await this.monitoringsRepository.remove(monitoring);
    return { id: monitoringId, removed: true };
  }

  async getManagementOverview(tenantId: string) {
    const customers = await this.findDetailedCustomers(tenantId);
    return this.buildManagementOverview(customers);
  }

  async getCustomerManagementOverview(tenantId: string, customerId: string) {
    const customer = await this.findDetailedCustomer(tenantId, customerId);
    return this.buildManagementOverview([customer]);
  }

  async seedDemoData(tenantId: string) {
    const existing = await this.customersRepository.count({ where: { tenantId } });

    if (existing > 0) {
      return;
    }

    const demoCustomers = [
      {
        name: 'Hospital Alfa',
        segment: 'Saude',
        criticality: CustomerCriticality.CRITICAL,
        serviceWindow: ServiceWindow.TWENTY_FOUR_BY_SEVEN,
        differentiatedService: true,
        hasPenalty: true,
        monthlyReports: true,
        periodicMeetings: true,
        assets: [
          ['Prontuario Eletronico', 'VMware VM', 'Backup VM', CustomerCriticality.CRITICAL, 30, 120],
          ['Banco SQL Clinico', 'Database', 'Backup Application-aware', CustomerCriticality.CRITICAL, 15, 60],
        ],
      },
      {
        name: 'Industria Beta',
        segment: 'Manufatura',
        criticality: CustomerCriticality.HIGH,
        serviceWindow: ServiceWindow.TWELVE_BY_FIVE,
        differentiatedService: true,
        hasPenalty: true,
        monthlyReports: true,
        periodicMeetings: false,
        assets: [
          ['ERP Producao', 'VMware VM', 'Replica', CustomerCriticality.HIGH, 60, 240],
          ['Servidor de Arquivos Engenharia', 'File Server', 'Backup Agent', CustomerCriticality.HIGH, 120, 360],
        ],
      },
      {
        name: 'Escritorio Gamma',
        segment: 'Servicos',
        criticality: CustomerCriticality.MEDIUM,
        serviceWindow: ServiceWindow.EIGHT_BY_FIVE,
        differentiatedService: false,
        hasPenalty: false,
        monthlyReports: false,
        periodicMeetings: true,
        assets: [
          ['Arquivos Corporativos', 'File Server', 'Backup Agent', CustomerCriticality.MEDIUM, 240, 480],
        ],
      },
      {
        name: 'Varejo Delta',
        segment: 'Varejo',
        criticality: CustomerCriticality.HIGH,
        serviceWindow: ServiceWindow.MIXED,
        differentiatedService: false,
        hasPenalty: false,
        monthlyReports: true,
        periodicMeetings: true,
        assets: [
          ['PDV Central', 'VMware VM', 'Backup VM', CustomerCriticality.HIGH, 60, 180],
          ['BI Comercial', 'Database', 'Backup SQL', CustomerCriticality.MEDIUM, 240, 480],
        ],
      },
    ] as const;

    for (const demo of demoCustomers) {
      const customer = await this.customersRepository.save(
        this.customersRepository.create({
          tenantId,
          name: demo.name,
          segment: demo.segment,
          criticality: demo.criticality,
          serviceWindow: demo.serviceWindow,
          differentiatedService: demo.differentiatedService,
          hasServiceCatalog: true,
          hasPriorityMatrix: demo.criticality !== CustomerCriticality.MEDIUM,
          hasOfficialSeverity: true,
          monthlyReports: demo.monthlyReports,
          periodicMeetings: demo.periodicMeetings,
          slaMeasurementMethod: 'Janela contratual + status normalizado Veeam + evidencias mensais',
          slaValidator: 'Gerencia de Operacao Backup',
          metadata: {},
        }),
      );

      const contract = await this.contractsRepository.save(
        this.contractsRepository.create({
          customerId: customer.id,
          name: `Contrato Backup ${demo.name}`,
          serviceScope: 'Monitoramento Veeam, tratamento de falhas, evidencias e relatorio mensal',
          startDate: '2026-01-01',
          endDate: null,
          hasPenalty: demo.hasPenalty,
          penaltyNotes: demo.hasPenalty ? 'Penalidade em incidente critico fora do SLA mensal.' : null,
          isActive: true,
        }),
      );

      await this.createDefaultSlas(customer, contract.id);
      await this.createDemoAssets(customer.id, demo.assets);
      await this.createDemoMonitorings(tenantId, customer.id, demo.name);
    }
  }

  private findDetailedCustomers(tenantId: string) {
    return this.customersRepository.find({
      where: { tenantId },
      relations: ['contracts', 'slas', 'criticalAssets', 'monitorings'],
      order: {
        name: 'ASC',
      },
    });
  }

  private async findDetailedCustomer(tenantId: string, customerId: string) {
    const customer = await this.customersRepository.findOne({
      where: { id: customerId, tenantId },
      relations: ['contracts', 'slas', 'criticalAssets', 'monitorings'],
    });

    if (!customer) {
      throw new NotFoundException('Cliente nao encontrado para este tenant.');
    }

    return customer;
  }

  private async findCustomerOrFail(tenantId: string, customerId: string) {
    const customer = await this.customersRepository.findOne({
      where: { id: customerId, tenantId },
    });

    if (!customer) {
      throw new NotFoundException('Cliente nao encontrado para este tenant.');
    }

    return customer;
  }

  private async findContractOrFail(customerId: string, contractId: string) {
    const contract = await this.contractsRepository.findOne({
      where: { id: contractId, customerId },
    });

    if (!contract) {
      throw new NotFoundException('Contrato nao encontrado para este cliente.');
    }

    return contract;
  }

  private async findSlaOrFail(customerId: string, slaId: string) {
    const sla = await this.slasRepository.findOne({
      where: { id: slaId, customerId },
    });

    if (!sla) {
      throw new NotFoundException('SLA nao encontrado para este cliente.');
    }

    return sla;
  }

  private async findAssetOrFail(customerId: string, assetId: string) {
    const asset = await this.assetsRepository.findOne({
      where: { id: assetId, customerId },
    });

    if (!asset) {
      throw new NotFoundException('Ativo critico nao encontrado para este cliente.');
    }

    return asset;
  }

  private async findMonitoringOrFail(tenantId: string, customerId: string, monitoringId: string) {
    const monitoring = await this.monitoringsRepository.findOne({
      where: { id: monitoringId, tenantId, customerId },
    });

    if (!monitoring) {
      throw new NotFoundException('Monitoramento nao encontrado para este cliente.');
    }

    return monitoring;
  }

  private async normalizeContractId(customerId: string, contractId?: string) {
    if (!contractId?.trim()) {
      return null;
    }

    const contract = await this.findContractOrFail(customerId, contractId);
    return contract.id;
  }

  private readStoredPassword(monitoring: CustomerMonitoring) {
    if (!monitoring.credentialSecret) {
      return null;
    }

    try {
      return this.credentialVault.decrypt(monitoring.credentialSecret);
    } catch {
      return null;
    }
  }

  private buildManagementOverview(customers: Customer[]) {
    const mappedCustomers = customers.map((customer, index) => this.mapCustomer(customer, index));
    const totalCustomers = customers.length;
    const totalContracts = customers.reduce((sum, customer) => sum + customer.contracts.length, 0);
    const allSlas = customers.flatMap((customer) => customer.slas);
    const allAssets = customers.flatMap((customer) => customer.criticalAssets);
    const allMonitorings = customers.flatMap((customer) => customer.monitorings);
    const sensitiveSlas = allSlas.filter((sla) => sla.isSensitive).length;
    const highRiskContracts = customers
      .flatMap((customer) => customer.contracts)
      .filter((contract) => contract.hasPenalty).length;
    const monitoredServices = this.buildMonitoredServices(customers);

    return {
      generatedAt: new Date().toISOString(),
      operationMap: {
        totalCustomers,
        totalContracts,
        totalCriticalAssets: allAssets.length,
        monitoredServices: monitoredServices.length,
        activeMonitorings: allMonitorings.filter((monitoring) => monitoring.enabled).length,
        criticalCustomers: customers.filter(
          (customer) => customer.criticality === CustomerCriticality.CRITICAL,
        ).length,
        differentiatedCustomers: customers.filter((customer) => customer.differentiatedService)
          .length,
        highRiskContracts,
        sensitiveSlas,
        monthlyReports: customers.filter((customer) => customer.monthlyReports).length,
        periodicMeetings: customers.filter((customer) => customer.periodicMeetings).length,
        slaCoveragePercent:
          totalCustomers === 0
            ? 0
            : Math.round(
                (customers.filter((customer) => customer.slas.length > 0).length /
                  totalCustomers) *
                  100,
              ),
        serviceWindows: this.countBy(customers.map((customer) => customer.serviceWindow)),
        criticalities: this.countBy(customers.map((customer) => customer.criticality)),
      },
      customers: mappedCustomers,
      monitoredServices,
      criticalities: this.buildCriticalities(customers),
      slaMatrix: this.buildSlaMatrix(customers),
      severityMatrix: this.buildSeverityMatrix(),
      priorityMatrix: this.buildPriorityMatrix(),
      contractRisks: this.buildContractRisks(customers),
      reportAttentionPoints: this.buildReportAttentionPoints(customers),
      bottlenecks: this.buildBottlenecks(customers),
      dashboards: this.buildDashboards(customers),
    };
  }

  private mapCustomer(customer: Customer, index: number) {
    const stats = this.calculateStats(customer, index);

    return {
      id: customer.id,
      name: customer.name,
      segment: customer.segment,
      criticality: customer.criticality,
      criticalityLabel: this.criticalityLabel(customer.criticality),
      serviceWindow: customer.serviceWindow,
      differentiatedService: customer.differentiatedService,
      hasServiceCatalog: customer.hasServiceCatalog,
      hasPriorityMatrix: customer.hasPriorityMatrix,
      hasOfficialSeverity: customer.hasOfficialSeverity,
      monthlyReports: customer.monthlyReports,
      periodicMeetings: customer.periodicMeetings,
      slaMeasurementMethod: customer.slaMeasurementMethod,
      slaValidator: customer.slaValidator,
      contracts: customer.contracts.map((contract) => ({
        id: contract.id,
        name: contract.name,
        serviceScope: contract.serviceScope,
        startDate: contract.startDate,
        endDate: contract.endDate,
        hasPenalty: contract.hasPenalty,
        penaltyNotes: contract.penaltyNotes,
        isActive: contract.isActive,
      })),
      slas: customer.slas.map((sla) => ({
        id: sla.id,
        severity: sla.severity,
        severityLabel: this.criticalityLabel(sla.severity),
        serviceType: sla.serviceType,
        responseMinutes: sla.responseMinutes,
        responseLabel: this.minutesLabel(sla.responseMinutes),
        resolutionMinutes: sla.resolutionMinutes,
        resolutionLabel: this.minutesLabel(sla.resolutionMinutes),
        rpoMinutes: sla.rpoMinutes,
        rpoLabel: this.minutesLabel(sla.rpoMinutes),
        rtoMinutes: sla.rtoMinutes,
        rtoLabel: this.minutesLabel(sla.rtoMinutes),
        businessHours: sla.businessHours,
        isSensitive: sla.isSensitive,
      })),
      criticalAssets: customer.criticalAssets.map((asset) => ({
        id: asset.id,
        name: asset.name,
        assetType: asset.assetType,
        serviceName: asset.serviceName,
        criticality: asset.criticality,
        criticalityLabel: this.criticalityLabel(asset.criticality),
        rpoMinutes: asset.rpoMinutes,
        rpoLabel: this.minutesLabel(asset.rpoMinutes),
        rtoMinutes: asset.rtoMinutes,
        rtoLabel: this.minutesLabel(asset.rtoMinutes),
      })),
      monitorings: customer.monitorings.map((monitoring) => this.mapMonitoring(monitoring)),
      metrics: {
        tickets: stats.tickets,
        criticalIncidents: stats.criticalIncidents,
        recurrentProblems: stats.recurrentProblems,
        bsr: stats.bsr,
        mttrLabel: this.minutesLabel(stats.mttrMinutes),
        operationBias:
          stats.reactiveActions > stats.preventiveActions ? 'Mais reativa' : 'Mais preventiva',
      },
    };
  }

  private mapMonitoring(monitoring: CustomerMonitoring) {
    return {
      id: monitoring.id,
      type: monitoring.type,
      name: monitoring.name,
      endpoint: monitoring.endpoint,
      apiVersion: monitoring.apiVersion,
      username: monitoring.username,
      credentialPreview: monitoring.credentialPreview,
      status: monitoring.status,
      mockMode: monitoring.mockMode,
      enabled: monitoring.enabled,
      collectionIntervalMinutes: monitoring.collectionIntervalMinutes,
      lastTestedAt: monitoring.lastTestedAt,
      lastSyncAt: monitoring.lastSyncAt,
      metadata: monitoring.metadata,
    };
  }

  private async createDefaultSlas(customer: Customer, contractId: string) {
    const profiles: Record<CustomerCriticality, SeverityProfile> = {
      [CustomerCriticality.CRITICAL]: {
        responseMinutes: 15,
        resolutionMinutes: 120,
        rpoMinutes: 30,
        rtoMinutes: 120,
      },
      [CustomerCriticality.HIGH]: {
        responseMinutes: 30,
        resolutionMinutes: 240,
        rpoMinutes: 60,
        rtoMinutes: 240,
      },
      [CustomerCriticality.MEDIUM]: {
        responseMinutes: 120,
        resolutionMinutes: 480,
        rpoMinutes: 240,
        rtoMinutes: 480,
      },
      [CustomerCriticality.LOW]: {
        responseMinutes: 240,
        resolutionMinutes: 1440,
        rpoMinutes: 1440,
        rtoMinutes: 2880,
      },
    };

    const severities = [
      CustomerCriticality.CRITICAL,
      CustomerCriticality.HIGH,
      CustomerCriticality.MEDIUM,
      CustomerCriticality.LOW,
    ];

    for (const severity of severities) {
      const profile = profiles[severity];
      await this.slasRepository.save(
        this.slasRepository.create({
          customerId: customer.id,
          contractId,
          severity,
          serviceType: 'Backup e recuperacao',
          responseMinutes: profile.responseMinutes,
          resolutionMinutes: profile.resolutionMinutes,
          rpoMinutes: profile.rpoMinutes,
          rtoMinutes: profile.rtoMinutes,
          businessHours:
            severity === CustomerCriticality.CRITICAL
              ? ServiceWindow.TWENTY_FOUR_BY_SEVEN
              : customer.serviceWindow,
          isSensitive: severity === CustomerCriticality.CRITICAL || customer.criticality === CustomerCriticality.CRITICAL,
          measurementNotes: 'Medido por abertura de incidente, status Veeam, restore point valido e evidencia mensal.',
        }),
      );
    }
  }

  private async createDemoAssets(
    customerId: string,
    assets: readonly (readonly [string, string, string, CustomerCriticality, number, number])[],
  ) {
    for (const asset of assets) {
      await this.assetsRepository.save(
        this.assetsRepository.create({
          customerId,
          name: asset[0],
          assetType: asset[1],
          serviceName: asset[2],
          criticality: asset[3],
          rpoMinutes: asset[4],
          rtoMinutes: asset[5],
          metadata: {},
        }),
      );
    }
  }

  private async createDemoMonitorings(tenantId: string, customerId: string, customerName: string) {
    const slug = customerName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    await this.monitoringsRepository.save([
      this.monitoringsRepository.create({
        tenantId,
        customerId,
        type: MonitoringIntegrationType.VEEAM_VBR,
        name: `${customerName} - VBR`,
        endpoint: `https://vbr-${slug}.mock.local:9419`,
        apiVersion: '1.3-rev1',
        username: 'svc-veeam-mock',
        credentialSecret: this.credentialVault.encrypt('mock-password'),
        credentialPreview: `svc-veeam-mock@vbr-${slug}.mock.local`,
        status: MonitoringStatus.MOCK,
        mockMode: true,
        enabled: true,
        collectionIntervalMinutes: 30,
        lastTestedAt: new Date(),
        metadata: {
          source: 'seed',
          mode: 'mock',
        },
      }),
      this.monitoringsRepository.create({
        tenantId,
        customerId,
        type: MonitoringIntegrationType.VEEAM_ONE,
        name: `${customerName} - Veeam ONE`,
        endpoint: `https://one-${slug}.mock.local`,
        apiVersion: null,
        username: 'svc-veeam-one-mock',
        credentialSecret: this.credentialVault.encrypt('mock-password'),
        credentialPreview: `svc-veeam-one-mock@one-${slug}.mock.local`,
        status: MonitoringStatus.MOCK,
        mockMode: true,
        enabled: true,
        collectionIntervalMinutes: 30,
        lastTestedAt: new Date(),
        metadata: {
          source: 'seed',
          mode: 'mock',
        },
      }),
    ]);
  }

  private hasEndpoint(endpoint?: VeeamEndpointCredentialsDto): boolean {
    return Boolean(endpoint?.endpoint?.trim());
  }

  private normalizeEndpoint(endpoint?: VeeamEndpointCredentialsDto): string {
    const value = endpoint?.endpoint?.trim();

    if (!value) {
      throw new BadRequestException('Endpoint Veeam nao informado.');
    }

    return value;
  }

  private buildMonitoringName(
    customerName: string,
    requestedName: string | undefined,
    type: MonitoringIntegrationType,
  ): string {
    const suffix = type === MonitoringIntegrationType.VEEAM_VBR ? 'VBR' : 'Veeam ONE';
    return requestedName?.trim() ? `${requestedName.trim()} - ${suffix}` : `${customerName} - ${suffix}`;
  }

  private buildMonitoredServices(customers: Customer[]) {
    return customers.flatMap((customer, customerIndex) =>
      customer.criticalAssets.map((asset, assetIndex) => {
        const latestStatus = this.pickStatus(customerIndex + assetIndex);
        return {
          id: asset.id,
          customerId: customer.id,
          customerName: customer.name,
          serviceName: asset.serviceName,
          assetName: asset.name,
          criticality: asset.criticality,
          criticalityLabel: this.criticalityLabel(asset.criticality),
          latestStatus,
          source: customer.monitorings.some((monitoring) => monitoring.type === MonitoringIntegrationType.VEEAM_VBR)
            ? 'Veeam VBR mock'
            : 'Cadastro manual',
        };
      }),
    );
  }

  private buildCriticalities(customers: Customer[]) {
    const levels = [
      CustomerCriticality.CRITICAL,
      CustomerCriticality.HIGH,
      CustomerCriticality.MEDIUM,
      CustomerCriticality.LOW,
    ];

    return levels.map((level) => ({
      level,
      label: this.criticalityLabel(level),
      customers: customers.filter((customer) => customer.criticality === level).length,
      assets: customers.flatMap((customer) => customer.criticalAssets).filter((asset) => asset.criticality === level).length,
      incidentDefinition: this.incidentDefinition(level),
    }));
  }

  private buildSlaMatrix(customers: Customer[]) {
    return customers.flatMap((customer) =>
      customer.slas.map((sla) => ({
        customerId: customer.id,
        customerName: customer.name,
        severity: sla.severity,
        severityLabel: this.criticalityLabel(sla.severity),
        serviceType: sla.serviceType,
        responseLabel: this.minutesLabel(sla.responseMinutes),
        resolutionLabel: this.minutesLabel(sla.resolutionMinutes),
        rpoLabel: this.minutesLabel(sla.rpoMinutes),
        rtoLabel: this.minutesLabel(sla.rtoMinutes),
        businessHours: sla.businessHours,
        isSensitive: sla.isSensitive,
        hasPenalty: customer.contracts.some((contract) => contract.hasPenalty),
      })),
    );
  }

  private buildSeverityMatrix() {
    return [
      {
        severity: CustomerCriticality.CRITICAL,
        label: 'Critico',
        definition: 'Servico essencial indisponivel, RPO/RTO ameacado ou falha de backup em ativo critico.',
        responseTarget: '15 min',
        resolutionTarget: '2 h',
        priority: 'P1',
      },
      {
        severity: CustomerCriticality.HIGH,
        label: 'Alto',
        definition: 'Falha relevante com impacto potencial em janela, retencao ou restore point.',
        responseTarget: '30 min',
        resolutionTarget: '4 h',
        priority: 'P2',
      },
      {
        severity: CustomerCriticality.MEDIUM,
        label: 'Medio',
        definition: 'Warning recorrente, gap pontual de coleta ou risco controlado.',
        responseTarget: '2 h',
        resolutionTarget: '8 h',
        priority: 'P3',
      },
      {
        severity: CustomerCriticality.LOW,
        label: 'Baixo',
        definition: 'Ajuste preventivo, melhoria operacional ou pendencia sem impacto imediato.',
        responseTarget: '4 h',
        resolutionTarget: '24 h',
        priority: 'P4',
      },
    ];
  }

  private buildPriorityMatrix() {
    return [
      { impact: 'Alto', urgency: 'Alta', priority: 'P1', handling: 'Atendimento imediato 24x7' },
      { impact: 'Alto', urgency: 'Media', priority: 'P2', handling: 'Atendimento priorizado na janela contratual' },
      { impact: 'Medio', urgency: 'Alta', priority: 'P2', handling: 'Tratamento no mesmo dia operacional' },
      { impact: 'Medio', urgency: 'Media', priority: 'P3', handling: 'Correcao planejada com acompanhamento' },
      { impact: 'Baixo', urgency: 'Baixa', priority: 'P4', handling: 'Backlog de melhoria continua' },
    ];
  }

  private buildContractRisks(customers: Customer[]) {
    return customers.flatMap((customer, index) =>
      customer.contracts
        .filter((contract) => contract.hasPenalty || customer.slas.some((sla) => sla.isSensitive))
        .map((contract) => {
          const stats = this.calculateStats(customer, index);
          return {
            customerId: customer.id,
            customerName: customer.name,
            contractName: contract.name,
            hasPenalty: contract.hasPenalty,
            sensitiveSlas: customer.slas.filter((sla) => sla.isSensitive).length,
            riskLevel:
              contract.hasPenalty && stats.criticalIncidents > 2
                ? 'alto'
                : contract.hasPenalty
                  ? 'medio'
                  : 'baixo',
            attention: contract.hasPenalty
              ? 'Validar evidencias mensais e tempo de resolucao de incidentes criticos.'
              : 'SLA sensivel sem penalidade cadastrada, mas com impacto operacional alto.',
          };
        }),
    );
  }

  private buildReportAttentionPoints(customers: Customer[]) {
    const withoutReports = customers.filter((customer) => !customer.monthlyReports).length;
    const withoutMeetings = customers.filter((customer) => !customer.periodicMeetings).length;
    const withoutPriority = customers.filter((customer) => !customer.hasPriorityMatrix).length;

    return [
      `${withoutReports} cliente(s) ainda sem relatorio contratual mensal cadastrado.`,
      `${withoutMeetings} cliente(s) sem reuniao periodica registrada.`,
      `${withoutPriority} cliente(s) precisam confirmar matriz de prioridade oficial.`,
      'Credenciais reais Veeam pendentes: conectores seguem em modo mock ate validacao.',
      'Relatorios mensais devem cruzar SLA contratual, evidencias Veeam e reincidencia por causa raiz.',
    ];
  }

  private buildBottlenecks(customers: Customer[]) {
    const mockMonitorings = customers.flatMap((customer) => customer.monitorings).filter((monitoring) => monitoring.mockMode).length;
    const sensitiveWithoutPenalty = customers.filter(
      (customer) =>
        customer.slas.some((sla) => sla.isSensitive) &&
        customer.contracts.every((contract) => !contract.hasPenalty),
    ).length;

    return [
      {
        title: 'Credenciais reais pendentes',
        severity: 'alto',
        detail: `${mockMonitorings} conector(es) Veeam estao usando dados ficticios.`,
      },
      {
        title: 'SLA sensivel sem penalidade explicita',
        severity: 'medio',
        detail: `${sensitiveWithoutPenalty} cliente(s) exigem revisao de risco contratual.`,
      },
      {
        title: 'Classificacao e matriz de prioridade',
        severity: 'medio',
        detail: 'Clientes sem matriz oficial podem gerar divergencia em resposta e resolucao.',
      },
      {
        title: 'Operacao ainda reativa em clientes criticos',
        severity: 'alto',
        detail: 'Falhas recorrentes ficticias indicam necessidade de plano preventivo por causa raiz.',
      },
    ];
  }

  private buildDashboards(customers: Customer[]) {
    const statsByCustomer = customers.map((customer, index) => ({
      customerId: customer.id,
      customerName: customer.name,
      criticality: customer.criticality,
      ...this.calculateStats(customer, index),
    }));

    const totalTickets = statsByCustomer.reduce((sum, stats) => sum + stats.tickets, 0);

    return {
      mostCriticalCustomers: statsByCustomer
        .filter((stats) => stats.criticality === CustomerCriticality.CRITICAL || stats.criticality === CustomerCriticality.HIGH)
        .sort((a, b) => b.criticalIncidents - a.criticalIncidents)
        .slice(0, 5),
      volumeByHour: [
        { hour: '00h', total: 9 },
        { hour: '03h', total: 17 },
        { hour: '06h', total: 24 },
        { hour: '09h', total: 14 },
        { hour: '12h', total: 11 },
        { hour: '15h', total: 18 },
        { hour: '18h', total: 28 },
        { hour: '21h', total: 35 },
      ],
      incidentTypes: [
        { type: 'Falha de job', total: 34 },
        { type: 'Capacidade repositorio', total: 18 },
        { type: 'Warning recorrente', total: 16 },
        { type: 'Credencial/API', total: 8 },
        { type: 'Restore point vencido', total: 7 },
      ],
      recurrentProblems: [
        { problem: 'Snapshot bloqueado', total: 12 },
        { problem: 'Repositorio acima de 85%', total: 9 },
        { problem: 'Job fora da janela', total: 7 },
        { problem: 'Workload sem restore point recente', total: 5 },
      ],
      mostActivatedCustomers: statsByCustomer
        .sort((a, b) => b.tickets - a.tickets)
        .slice(0, 5)
        .map((stats) => ({
          customerId: stats.customerId,
          customerName: stats.customerName,
          total: stats.tickets,
        })),
      criticalIncidentsByCustomer: statsByCustomer
        .sort((a, b) => b.criticalIncidents - a.criticalIncidents)
        .map((stats) => ({
          customerId: stats.customerId,
          customerName: stats.customerName,
          total: stats.criticalIncidents,
        })),
      sensitiveSlaCustomers: customers
        .filter((customer) => customer.slas.some((sla) => sla.isSensitive))
        .map((customer, index) => ({
          customerId: customer.id,
          customerName: customer.name,
          sensitiveSlas: customer.slas.filter((sla) => sla.isSensitive).length,
          bsr: this.calculateStats(customer, index).bsr,
        })),
      volumeAverages: {
        daily: Math.round(totalTickets / 30),
        weekly: Math.round(totalTickets / 4),
        monthly: totalTickets,
      },
      reactiveVsPreventive: statsByCustomer.map((stats) => ({
        customerId: stats.customerId,
        customerName: stats.customerName,
        reactive: stats.reactiveActions,
        preventive: stats.preventiveActions,
        bias: stats.reactiveActions > stats.preventiveActions ? 'reativa' : 'preventiva',
      })),
    };
  }

  private calculateStats(customer: Customer, index: number): CustomerStats {
    const baseByCriticality: Record<CustomerCriticality, number> = {
      [CustomerCriticality.CRITICAL]: 34,
      [CustomerCriticality.HIGH]: 24,
      [CustomerCriticality.MEDIUM]: 14,
      [CustomerCriticality.LOW]: 6,
    };
    const base = baseByCriticality[customer.criticality] + index * 3;
    const criticalIncidents =
      customer.criticality === CustomerCriticality.CRITICAL
        ? 5 + index
        : customer.criticality === CustomerCriticality.HIGH
          ? 3 + index
          : 1;

    return {
      tickets: base,
      criticalIncidents,
      recurrentProblems: Math.max(1, Math.round(base / 7)),
      preventiveActions: customer.monthlyReports ? 12 - index : 5,
      reactiveActions: criticalIncidents * 3 + index,
      bsr: Math.max(91, 99.2 - criticalIncidents * 0.7),
      mttrMinutes: 75 + criticalIncidents * 24,
    };
  }

  private countBy(values: string[]) {
    const totals = values.reduce<Record<string, number>>((acc, value) => {
      acc[value] = (acc[value] ?? 0) + 1;
      return acc;
    }, {});

    return Object.entries(totals).map(([name, total]) => ({
      name,
      label: this.enumLabel(name),
      total,
    }));
  }

  private criticalityLabel(criticality: CustomerCriticality): string {
    const labels: Record<CustomerCriticality, string> = {
      [CustomerCriticality.CRITICAL]: 'Critico',
      [CustomerCriticality.HIGH]: 'Alto',
      [CustomerCriticality.MEDIUM]: 'Medio',
      [CustomerCriticality.LOW]: 'Baixo',
    };

    return labels[criticality];
  }

  private enumLabel(value: string): string {
    if (Object.values(CustomerCriticality).includes(value as CustomerCriticality)) {
      return this.criticalityLabel(value as CustomerCriticality);
    }

    const serviceWindowLabels: Record<ServiceWindow, string> = {
      [ServiceWindow.EIGHT_BY_FIVE]: '8x5',
      [ServiceWindow.TWELVE_BY_FIVE]: '12x5',
      [ServiceWindow.TWENTY_FOUR_BY_SEVEN]: '24x7',
      [ServiceWindow.MIXED]: 'Misto',
      [ServiceWindow.CUSTOM]: 'Personalizado',
    };

    return serviceWindowLabels[value as ServiceWindow] ?? value;
  }

  private incidentDefinition(criticality: CustomerCriticality): string {
    const definitions: Record<CustomerCriticality, string> = {
      [CustomerCriticality.CRITICAL]: 'Ativo essencial sem backup valido, restore point vencido ou SLA 24x7 em risco.',
      [CustomerCriticality.HIGH]: 'Falha com impacto relevante em janela, retencao ou continuidade.',
      [CustomerCriticality.MEDIUM]: 'Warning operacional ou risco controlado em workload nao critico.',
      [CustomerCriticality.LOW]: 'Ajuste preventivo, melhoria ou pendencia sem impacto imediato.',
    };

    return definitions[criticality];
  }

  private minutesLabel(minutes: number | null): string {
    if (minutes === null) {
      return 'Nao definido';
    }

    if (minutes < 60) {
      return `${minutes} min`;
    }

    if (minutes % 60 === 0) {
      return `${minutes / 60} h`;
    }

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return `${hours} h ${remaining} min`;
  }

  private pickStatus(seed: number): 'success' | 'warning' | 'failed' {
    const statuses = ['success', 'warning', 'failed'] as const;
    return statuses[seed % statuses.length];
  }
}
