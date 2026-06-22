import { Injectable } from '@nestjs/common';
import { CreateBackupEvidenceDto } from './dto/create-backup-evidence.dto';

type BackupEvidence = {
  id: string;
  tenantId: string;
  type: string;
  customerName: string;
  description: string;
  createdAt: string;
  source: 'mock' | 'manual';
};

export type BackupQueryScope = {
  customerName?: string;
  customerId?: string;
  monitoringId?: string;
};

@Injectable()
export class BackupService {
  private readonly manualEvidence: BackupEvidence[] = [];

  getEnvironments(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'env-hospital-alfa',
        customerName: 'Hospital Alfa',
        name: 'VBR Producao Hospital Alfa',
        vbrEndpoint: 'https://vbr-hospital-alfa.mock.local:9419',
        oneEndpoint: 'https://one-hospital-alfa.mock.local',
        serviceWindow: '24x7',
        criticality: 'critical',
        source: 'mock',
      },
      {
        id: 'env-industria-beta',
        customerName: 'Industria Beta',
        name: 'VBR Producao Industria Beta',
        vbrEndpoint: 'https://vbr-industria-beta.mock.local:9419',
        oneEndpoint: 'https://one-industria-beta.mock.local',
        serviceWindow: '12x5',
        criticality: 'high',
        source: 'mock',
      },
      {
        id: 'env-escritorio-gamma',
        customerName: 'Escritorio Gamma',
        name: 'VBR Arquivos Escritorio Gamma',
        vbrEndpoint: 'https://vbr-escritorio-gamma.mock.local:9419',
        oneEndpoint: 'https://one-escritorio-gamma.mock.local',
        serviceWindow: '8x5',
        criticality: 'medium',
        source: 'mock',
      },
      {
        id: 'env-varejo-delta',
        customerName: 'Varejo Delta',
        name: 'VBR Producao Varejo Delta',
        vbrEndpoint: 'https://vbr-varejo-delta.mock.local:9419',
        oneEndpoint: 'https://one-varejo-delta.mock.local',
        serviceWindow: 'misto',
        criticality: 'high',
        source: 'mock',
      },
    ], customerName);
  }

  getWorkloads(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'wl-prontuario',
        customerName: 'Hospital Alfa',
        name: 'Prontuario Eletronico',
        platform: 'VMware',
        protected: true,
        latestRestorePointAt: this.hoursAgo(3),
        rpoMinutes: 30,
        rpoStatus: 'at_risk',
      },
      {
        id: 'wl-erp-beta',
        customerName: 'Industria Beta',
        name: 'ERP Producao',
        platform: 'VMware',
        protected: true,
        latestRestorePointAt: this.hoursAgo(1),
        rpoMinutes: 60,
        rpoStatus: 'compliant',
      },
      {
        id: 'wl-files-delta',
        customerName: 'Varejo Delta',
        name: 'Arquivos PDV',
        platform: 'Windows Agent',
        protected: false,
        latestRestorePointAt: this.hoursAgo(32),
        rpoMinutes: 240,
        rpoStatus: 'violated',
      },
    ], customerName);
  }

  getPolicies() {
    return [
      {
        id: 'policy-32110-critical',
        name: 'Politica 3-2-1-1-0 Criticos',
        retentionDays: 30,
        immutableDays: 14,
        offsiteCopy: true,
        workloadScope: 'Ativos criticos',
        source: 'mock',
      },
      {
        id: 'policy-standard',
        name: 'Politica Padrao 8x5',
        retentionDays: 14,
        immutableDays: 0,
        offsiteCopy: false,
        workloadScope: 'Ativos medio/baixo',
        source: 'mock',
      },
    ];
  }

  getJobs(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'job-sql-producao',
        customerName: 'Hospital Alfa',
        name: 'SQL-Producao-Diario',
        type: 'Backup',
        status: 'success',
        schedule: 'Diario 22h',
        latestRunAt: this.minutesAgo(36),
      },
      {
        id: 'job-erp-replica',
        customerName: 'Industria Beta',
        name: 'ERP-Financeiro-Replica',
        type: 'Replica',
        status: 'failed',
        schedule: 'A cada 4h',
        latestRunAt: this.minutesAgo(98),
      },
      {
        id: 'job-files-agent',
        customerName: 'Varejo Delta',
        name: 'Arquivos-Criticos-Agent',
        type: 'Agent',
        status: 'warning',
        schedule: 'Diario 20h',
        latestRunAt: this.hoursAgo(4),
      },
      {
        id: 'job-gamma-files',
        customerName: 'Escritorio Gamma',
        name: 'Arquivos-Corporativos-Diario',
        type: 'Agent',
        status: 'not_run',
        schedule: 'Diario 20h',
        latestRunAt: this.hoursAgo(36),
      },
    ], customerName);
  }

  getRepositories(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'repo-linux-01',
        customerName: 'Hospital Alfa',
        name: 'Repo-Linux-Immutable-01',
        customerScope: 'Criticos',
        capacityTb: 120,
        usedTb: 82,
        usedPercent: 68,
        immutable: true,
        daysToFull: 146,
      },
      {
        id: 'repo-nas-legacy',
        customerName: 'Industria Beta',
        name: 'Repo-NAS-Legado-02',
        customerScope: 'Compartilhado',
        capacityTb: 64,
        usedTb: 58,
        usedPercent: 91,
        immutable: false,
        daysToFull: 41,
      },
      {
        id: 'repo-gamma-files',
        customerName: 'Escritorio Gamma',
        name: 'Repo-SMB-Gamma-01',
        customerScope: 'Arquivos corporativos',
        capacityTb: 18,
        usedTb: 11,
        usedPercent: 61,
        immutable: false,
        daysToFull: 132,
      },
      {
        id: 'repo-delta-pdv',
        customerName: 'Varejo Delta',
        name: 'Repo-Linux-PDV-01',
        customerScope: 'PDV e BI',
        capacityTb: 48,
        usedTb: 39,
        usedPercent: 81,
        immutable: true,
        daysToFull: 74,
      },
    ], customerName);
  }

  getJobRuns(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'run-001',
        jobId: 'job-sql-producao',
        customerName: 'Hospital Alfa',
        status: 'success',
        startedAt: this.minutesAgo(78),
        endedAt: this.minutesAgo(36),
        durationMinutes: 42,
      },
      {
        id: 'run-002',
        jobId: 'job-erp-replica',
        customerName: 'Industria Beta',
        status: 'failed',
        startedAt: this.minutesAgo(115),
        endedAt: this.minutesAgo(98),
        durationMinutes: 17,
        failureReason: 'Snapshot bloqueado no hypervisor.',
      },
      {
        id: 'run-003',
        jobId: 'job-files-agent',
        customerName: 'Varejo Delta',
        status: 'warning',
        startedAt: this.hoursAgo(5),
        endedAt: this.hoursAgo(4),
        durationMinutes: 61,
        failureReason: 'Alguns arquivos permaneceram bloqueados durante a janela.',
      },
      {
        id: 'run-004',
        jobId: 'job-gamma-files',
        customerName: 'Escritorio Gamma',
        status: 'not_run',
        startedAt: null,
        endedAt: null,
        durationMinutes: 0,
        failureReason: 'Job nao iniciou dentro da janela esperada.',
      },
    ], customerName);
  }

  getLatestStatus(customerName?: string) {
    const jobs = this.getJobs(customerName);

    return {
      generatedAt: new Date().toISOString(),
      totals: {
        success: jobs.filter((job) => job.status === 'success').length,
        warning: jobs.filter((job) => job.status === 'warning').length,
        failed: jobs.filter((job) => job.status === 'failed').length,
        running: jobs.filter((job) => job.status === 'running').length,
        notRun: jobs.filter((job) => job.status === 'not_run').length,
      },
      queue: jobs.filter((job) => job.status !== 'success'),
    };
  }

  getRecurrentFailures(customerName?: string) {
    return this.filterByCustomer([
      {
        customerName: 'Industria Beta',
        jobName: 'ERP-Financeiro-Replica',
        occurrences: 5,
        probableCause: 'Snapshot bloqueado',
        recommendedAction: 'Revisar consolidacao de snapshot e janela do hypervisor.',
      },
      {
        customerName: 'Varejo Delta',
        jobName: 'Arquivos-Criticos-Agent',
        occurrences: 3,
        probableCause: 'Arquivos ignorados por lock',
        recommendedAction: 'Mapear processo que mantem arquivos abertos na janela de backup.',
      },
    ], customerName);
  }

  getJobsNotRun(customerName?: string) {
    return this.filterByCustomer([
      {
        customerName: 'Escritorio Gamma',
        jobName: 'Arquivos-Corporativos-Diario',
        expectedWindow: '20h-23h',
        lastSuccessAt: this.hoursAgo(36),
        severity: 'medium',
      },
    ], customerName);
  }

  getAlarms(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'alarm-repo-90',
        source: 'veeam_one_mock',
        customerName: 'Industria Beta',
        severity: 'high',
        title: 'Repositorio acima de 90% de uso',
        createdAt: this.hoursAgo(3),
      },
      {
        id: 'alarm-bp-immutability',
        source: 'veeam_one_mock',
        customerName: 'Escritorio Gamma',
        severity: 'medium',
        title: 'Politica sem copia imutavel',
        createdAt: this.hoursAgo(8),
      },
    ], customerName);
  }

  getCapacityForecast(customerName?: string) {
    return this.getRepositories(customerName).map((repository) => ({
      repositoryId: repository.id,
      name: repository.name,
      customerName: repository.customerName,
      daysToFull: repository.daysToFull,
      forecastStatus: repository.daysToFull < 90 ? 'at_risk' : 'healthy',
      projectedFullDate: this.daysFromNow(repository.daysToFull),
    }));
  }

  getRestorePoints(customerName?: string) {
    return this.filterByCustomer([
      {
        workloadName: 'Prontuario Eletronico',
        customerName: 'Hospital Alfa',
        restorePointAt: this.hoursAgo(3),
        valid: true,
        rpoMinutes: 30,
      },
      {
        workloadName: 'Arquivos PDV',
        customerName: 'Varejo Delta',
        restorePointAt: this.hoursAgo(32),
        valid: false,
        rpoMinutes: 240,
      },
      {
        workloadName: 'Arquivos Corporativos',
        customerName: 'Escritorio Gamma',
        restorePointAt: this.hoursAgo(36),
        valid: false,
        rpoMinutes: 240,
      },
    ], customerName);
  }

  getRestoreTests(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'restore-test-001',
        customerName: 'Hospital Alfa',
        workloadName: 'Banco SQL Clinico',
        status: 'success',
        testedAt: this.daysAgo(9),
        evidenceRequired: true,
        evidenceStatus: 'valid',
      },
      {
        id: 'restore-test-002',
        customerName: 'Industria Beta',
        workloadName: 'ERP Producao',
        status: 'pending',
        testedAt: null,
        evidenceRequired: true,
        evidenceStatus: 'missing',
      },
      {
        id: 'restore-test-003',
        customerName: 'Escritorio Gamma',
        workloadName: 'Arquivos Corporativos',
        status: 'pending',
        testedAt: null,
        evidenceRequired: true,
        evidenceStatus: 'missing',
      },
      {
        id: 'restore-test-004',
        customerName: 'Varejo Delta',
        workloadName: 'PDV Central',
        status: 'failed',
        testedAt: this.daysAgo(18),
        evidenceRequired: true,
        evidenceStatus: 'invalid',
      },
    ], customerName);
  }

  getKpiOverview(customerName?: string) {
    const jobs = this.getJobs(customerName);
    const repositories = this.getRepositories(customerName);
    const risks = this.getRisks(customerName);
    const restoreTests = this.getRestoreTests(customerName);
    const successCount = jobs.filter((job) => job.status === 'success').length;
    const bsr = jobs.length === 0 ? 100 : Number(((successCount / jobs.length) * 100).toFixed(1));
    const capacityMarginDays = repositories.length === 0
      ? 0
      : Math.min(...repositories.map((repository) => repository.daysToFull));
    const restoreSuccessRate = restoreTests.length === 0
      ? 100
      : Number(((restoreTests.filter((test) => test.status === 'success').length / restoreTests.length) * 100).toFixed(1));
    const criticalRiskPenalty = risks.filter((risk) => risk.severity === 'critical').length * 8;
    const highRiskPenalty = risks.filter((risk) => risk.severity === 'high').length * 4;

    return {
      generatedAt: new Date().toISOString(),
      bsr,
      rpoCompliance: Math.max(82, 98 - criticalRiskPenalty - highRiskPenalty),
      rtoCompliance: Math.max(84, 97 - criticalRiskPenalty - highRiskPenalty),
      restoreSuccessRate,
      mttrMinutes: jobs.some((job) => job.status === 'failed') ? 168 : 72,
      capacityMarginDays,
      compliance32110: Math.max(70, 92 - criticalRiskPenalty - highRiskPenalty),
      source: 'mock',
    };
  }

  getRisks(customerName?: string) {
    return this.filterByCustomer([
      {
        id: 'risk-repo-capacity',
        severity: 'high',
        customerName: 'Industria Beta',
        title: 'Repositorio com previsao abaixo de 90 dias',
        mitigation: 'Planejar expansao ou mover cadeia de backup para repositorio imutavel.',
      },
      {
        id: 'risk-rpo-gap',
        severity: 'critical',
        customerName: 'Varejo Delta',
        title: 'Workload sem restore point recente',
        mitigation: 'Priorizar reexecucao e validar credencial do agente.',
      },
      {
        id: 'risk-gamma-not-run',
        severity: 'medium',
        customerName: 'Escritorio Gamma',
        title: 'Job sem execucao dentro da janela esperada',
        mitigation: 'Validar agendamento, credencial do agente e disponibilidade do servidor de arquivos.',
      },
    ], customerName);
  }

  getEvidence(tenantId: string) {
    return [
      {
        id: 'evidence-mock-001',
        tenantId,
        type: 'restore-test',
        customerName: 'Hospital Alfa',
        description: 'Evidencia mock de restore test concluido.',
        createdAt: this.daysAgo(9),
        source: 'mock',
      },
      ...this.manualEvidence.filter((evidence) => evidence.tenantId === tenantId),
    ];
  }

  createEvidence(tenantId: string, dto: CreateBackupEvidenceDto) {
    const evidence: BackupEvidence = {
      id: `evidence-${Date.now()}`,
      tenantId,
      type: dto.type ?? 'manual',
      customerName: dto.customerName ?? 'Cliente nao informado',
      description: dto.description ?? 'Evidencia manual sem descricao.',
      createdAt: new Date().toISOString(),
      source: 'manual',
    };

    this.manualEvidence.push(evidence);
    return evidence;
  }

  getDailySummary(customerName?: string) {
    return {
      date: new Date().toISOString().slice(0, 10),
      summary: 'Resumo operacional mock por cliente com jobs, riscos e fila segregados.',
      queue: this.getLatestStatus(customerName).queue,
      risks: this.getRisks(customerName),
    };
  }

  getMonthlyCapacity(customerName?: string) {
    return {
      period: new Date().toISOString().slice(0, 7),
      repositories: this.getRepositories(customerName),
      forecast: this.getCapacityForecast(customerName),
      attention: 'Repositorio Repo-NAS-Legado-02 exige plano de capacidade antes de 90 dias.',
    };
  }

  getComplianceReport(customerName?: string) {
    return {
      period: new Date().toISOString().slice(0, 7),
      kpis: this.getKpiOverview(customerName),
      restoreTests: this.getRestoreTests(customerName),
      risks: this.getRisks(customerName),
      source: 'mock',
    };
  }

  getInfrastructureProxies(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const jobs = this.jobsForScope(scope);

    return this.filterByCustomer([
      ...jobs.map((job, index) => ({
        id: `proxy-${job.id}`,
        customerName: job.customerName,
        name: index % 2 === 0 ? 'Proxy-VMware-01' : 'Proxy-Agent-01',
        source: 'veeam_vbr_mock',
        transportMode: index % 2 === 0 ? 'hotadd' : 'network',
        status: job.status === 'failed' ? 'degraded' : 'healthy',
        activeTasks: job.status === 'success' ? 0 : 1,
        maxTasks: index % 2 === 0 ? 8 : 4,
        bottleneck: job.status === 'failed' ? 'source' : job.status === 'warning' ? 'target' : 'none',
        collectedAt: new Date().toISOString(),
      })),
    ], customerName);
  }

  getInfrastructureMountServers(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return this.getRepositories(customerName).map((repository, index) => ({
      id: `mount-${repository.id}`,
      customerName: repository.customerName,
      name: index % 2 === 0 ? 'Mount-Server-Principal' : 'Mount-Server-DR',
      source: 'veeam_vbr_mock',
      repositoryName: repository.name,
      status: repository.usedPercent > 90 ? 'attention' : 'healthy',
      defaultServer: index === 0,
      lastValidationAt: this.hoursAgo(index + 2),
    }));
  }

  getInfrastructureServers(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const environments = this.getEnvironments(customerName);

    return environments.flatMap((environment, index) => [
      {
        id: `server-vbr-${environment.id}`,
        customerName: environment.customerName,
        name: environment.name,
        source: 'veeam_vbr_mock',
        role: 'backup_server',
        status: 'healthy',
        version: '13.0',
        lastRescanAt: this.hoursAgo(index + 1),
      },
      {
        id: `server-hv-${environment.id}`,
        customerName: environment.customerName,
        name: `Hypervisor ${environment.customerName}`,
        source: 'veeam_one_mock',
        role: 'hypervisor',
        status: environment.criticality === 'critical' ? 'attention' : 'healthy',
        version: 'VMware/Hyper-V mock',
        lastRescanAt: this.hoursAgo(index + 4),
      },
    ]);
  }

  getInfrastructureServices(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const risks = this.getRisks(customerName);
    const hasCriticalRisk = risks.some((risk) => risk.severity === 'critical');

    return [
      {
        id: 'svc-vbr',
        customerName: customerName ?? 'Todos',
        source: 'veeam_vbr_mock',
        name: 'Veeam Backup Service',
        status: hasCriticalRisk ? 'degraded' : 'healthy',
        checkedAt: new Date().toISOString(),
        message: hasCriticalRisk ? 'Risco critico em workload protegido.' : 'Servicos VBR respondendo em modo mock.',
      },
      {
        id: 'svc-one',
        customerName: customerName ?? 'Todos',
        source: 'veeam_one_mock',
        name: 'Veeam ONE Monitoring Service',
        status: risks.length > 0 ? 'attention' : 'healthy',
        checkedAt: new Date().toISOString(),
        message: risks.length > 0 ? 'Alarmes ou boas praticas pendentes.' : 'Saude agregada sem alarmes relevantes.',
      },
    ];
  }

  getRepositoryStates(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return this.getRepositories(customerName).map((repository) => ({
      repositoryId: repository.id,
      customerName: repository.customerName,
      name: repository.name,
      source: 'veeam_vbr_mock',
      state: repository.usedPercent > 90 ? 'warning' : 'ready',
      sealedMode: false,
      maintenanceMode: false,
      immutable: repository.immutable,
      usedPercent: repository.usedPercent,
      daysToFull: repository.daysToFull,
      collectedAt: new Date().toISOString(),
    }));
  }

  getJobStates(scope?: BackupQueryScope) {
    return this.jobsForScope(scope).map((job) => ({
      jobId: job.id,
      customerName: job.customerName,
      name: job.name,
      source: 'veeam_vbr_mock',
      state: job.status === 'success' ? 'idle' : job.status,
      enabled: job.status !== 'not_run',
      retryAvailable: job.status === 'failed',
      latestRunAt: job.latestRunAt,
    }));
  }

  getJobConfiguration(jobId: string, scope?: BackupQueryScope) {
    const job = this.jobsForScope(scope).find((item) => item.id === jobId) ?? this.jobsForScope(scope)[0];

    return {
      jobId,
      customerName: job?.customerName ?? this.scopedCustomerName(scope) ?? 'Cliente mock',
      name: job?.name ?? 'Job mock nao localizado',
      source: 'veeam_vbr_mock',
      mode: job?.type === 'Replica' ? 'replica' : 'incremental_forward',
      schedule: job?.schedule ?? 'Diario 22h',
      retention: {
        restorePoints: 14,
        gfs: {
          weekly: 4,
          monthly: 3,
          yearly: 1,
        },
      },
      applicationAware: true,
      encrypted: true,
      lastConfigSyncAt: this.hoursAgo(2),
    };
  }

  getSessions(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return this.jobRunsForScope(scope).map((run) => ({
      ...run,
      source: 'veeam_vbr_mock',
      bottleneck: run.status === 'failed' ? 'source' : run.status === 'warning' ? 'target' : 'none',
      processedGb: run.durationMinutes * 8,
      readGb: run.durationMinutes * 7,
      transferredGb: Math.max(1, Math.round(run.durationMinutes * 2.4)),
      customerName: run.customerName ?? customerName,
    }));
  }

  getTaskSessions(scope?: BackupQueryScope) {
    return this.sessionsWithFallback(scope).flatMap((session, index) => [
      {
        id: `task-${session.id}-scan`,
        sessionId: session.id,
        customerName: session.customerName,
        source: 'veeam_vbr_mock',
        objectName: index % 2 === 0 ? 'VM principal' : 'Servidor de arquivos',
        step: 'read',
        status: session.status,
        durationMinutes: Math.max(1, Math.round(session.durationMinutes * 0.4)),
        bottleneck: session.bottleneck,
        throughputMbps: session.status === 'failed' ? 72 : 210,
      },
      {
        id: `task-${session.id}-transfer`,
        sessionId: session.id,
        customerName: session.customerName,
        source: 'veeam_vbr_mock',
        objectName: index % 2 === 0 ? 'VM principal' : 'Servidor de arquivos',
        step: 'transfer',
        status: session.status === 'failed' ? 'warning' : session.status,
        durationMinutes: Math.max(1, Math.round(session.durationMinutes * 0.6)),
        bottleneck: session.status === 'warning' ? 'target' : 'none',
        throughputMbps: session.status === 'failed' ? 58 : 185,
      },
    ]);
  }

  getWindowCompliance(scope?: BackupQueryScope) {
    return this.jobsForScope(scope).map((job) => ({
      jobId: job.id,
      customerName: job.customerName,
      name: job.name,
      expectedWindow: job.schedule,
      latestRunAt: job.latestRunAt,
      status: job.status === 'not_run' ? 'violated' : job.status === 'failed' ? 'at_risk' : 'compliant',
      source: 'analytics_mock',
    }));
  }

  getPerformanceThroughput(scope?: BackupQueryScope) {
    return this.sessionsWithFallback(scope).map((session) => ({
      sessionId: session.id,
      customerName: session.customerName,
      source: 'veeam_vbr_mock',
      processedGb: session.processedGb,
      readGb: session.readGb,
      transferredGb: session.transferredGb,
      durationMinutes: session.durationMinutes,
      throughputMbps: Math.round((session.transferredGb * 1024 * 8) / Math.max(1, session.durationMinutes * 60)),
    }));
  }

  getPerformanceEfficiency(scope?: BackupQueryScope) {
    return this.jobsForScope(scope).map((job, index) => ({
      jobId: job.id,
      customerName: job.customerName,
      name: job.name,
      source: 'analytics_mock',
      compressionRatio: Number((1.8 + index * 0.2).toFixed(1)),
      dedupRatio: Number((2.1 + index * 0.3).toFixed(1)),
      changeRatePercent: job.status === 'warning' ? 18 : job.status === 'failed' ? 24 : 9,
      status: job.status === 'success' ? 'healthy' : 'attention',
    }));
  }

  getPerformanceBottlenecks(scope?: BackupQueryScope) {
    return this.jobsForScope(scope)
      .filter((job) => job.status !== 'success')
      .map((job) => ({
        id: `bottleneck-${job.id}`,
        jobId: job.id,
        customerName: job.customerName,
        jobName: job.name,
        source: 'analytics_mock',
        bottleneck: job.status === 'failed' ? 'source' : 'target',
        severity: job.status === 'failed' ? 'high' : 'medium',
        evidence: job.status === 'failed'
          ? 'Falha recorrente durante snapshot ou leitura do workload.'
          : 'Transferencia concluiu com warning e throughput abaixo da media.',
        recommendation: job.status === 'failed'
          ? 'Revisar snapshot, proxy e disponibilidade do hypervisor.'
          : 'Validar latencia do repositorio e janela de backup.',
      }));
  }

  getPerformanceTrends(scope?: BackupQueryScope) {
    return this.jobsForScope(scope).map((job, index) => ({
      jobId: job.id,
      customerName: job.customerName,
      name: job.name,
      source: 'analytics_mock',
      points: [6, 5, 4, 3, 2, 1].map((daysAgo, pointIndex) => ({
        date: this.daysAgo(daysAgo).slice(0, 10),
        processedGb: 120 + index * 35 + pointIndex * (job.status === 'success' ? 6 : 14),
        durationMinutes: 38 + index * 12 + pointIndex * 3,
      })),
    }));
  }

  getFailureLogs(scope?: BackupQueryScope) {
    return this.sessionsWithFallback(scope)
      .filter((session) => session.status !== 'success')
      .map((session) => ({
        id: `log-${session.id}`,
        sessionId: session.id,
        customerName: session.customerName,
        source: 'veeam_vbr_mock',
        severity: session.status === 'failed' ? 'high' : 'medium',
        stage: session.status === 'failed' ? 'snapshot' : 'transfer',
        message: session.failureReason ?? 'Aviso operacional identificado durante a sessao.',
        probableCause: session.status === 'failed' ? 'Snapshot bloqueado ou proxy indisponivel.' : 'Latencia no destino ou arquivo bloqueado.',
        createdAt: session.endedAt ?? new Date().toISOString(),
      }));
  }

  getBestPractices(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return [
      ...this.getRepositories(customerName)
        .filter((repository) => !repository.immutable)
        .map((repository) => ({
          id: `bp-immutable-${repository.id}`,
          customerName: repository.customerName,
          source: 'veeam_one_mock',
          category: 'immutability',
          severity: 'high',
          title: 'Repositorio sem imutabilidade',
          evidence: `${repository.name} esta sem flag de imutabilidade no mock.`,
          recommendation: 'Planejar copia imutavel para aderencia 3-2-1-1-0.',
        })),
      ...this.getPerformanceBottlenecks(scope).map((item) => ({
        id: `bp-${item.id}`,
        customerName: item.customerName,
        source: 'veeam_one_mock',
        category: 'performance',
        severity: item.severity,
        title: 'Gargalo de performance recorrente',
        evidence: item.evidence,
        recommendation: item.recommendation,
      })),
    ];
  }

  getSecurityEvents(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const risks = this.getRisks(customerName);

    return risks.map((risk) => ({
      id: `security-${risk.id}`,
      customerName: risk.customerName,
      source: 'veeam_vbr_mock',
      category: risk.severity === 'critical' ? 'malware_or_rpo_gap' : 'security_analyzer',
      severity: risk.severity,
      title: risk.title,
      status: risk.severity === 'critical' ? 'open' : 'acknowledged',
      createdAt: this.hoursAgo(risk.severity === 'critical' ? 2 : 8),
    }));
  }

  getSureBackupTests(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return this.getRestoreTests(customerName).map((test) => ({
      ...test,
      source: 'veeam_one_mock',
      jobName: `SureBackup ${test.workloadName}`,
      applicationChecks: test.status === 'success' ? ['ping', 'heartbeat', 'app-port'] : ['ping'],
      evidenceValid: test.evidenceStatus === 'valid',
    }));
  }

  getManualRestores(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return this.filterByCustomer([
      {
        id: 'restore-manual-hospital-001',
        customerName: 'Hospital Alfa',
        source: 'veeam_vbr_mock',
        type: 'file_restore',
        objectName: 'Banco SQL Clinico',
        requestedBy: 'Operacao Backup',
        status: 'success',
        startedAt: this.daysAgo(11),
        evidenceStatus: 'valid',
      },
      {
        id: 'restore-manual-delta-001',
        customerName: 'Varejo Delta',
        source: 'veeam_vbr_mock',
        type: 'instant_vm_recovery',
        objectName: 'PDV Central',
        requestedBy: 'Operacao Backup',
        status: 'failed',
        startedAt: this.daysAgo(18),
        evidenceStatus: 'invalid',
      },
    ], customerName);
  }

  getDeltaIncremental(scope?: BackupQueryScope) {
    return this.jobsForScope(scope).map((job, index) => ({
      jobId: job.id,
      customerName: job.customerName,
      jobName: job.name,
      source: 'analytics_mock',
      baseline: 'latest_incremental',
      previousTransferredGb: 18 + index * 5,
      currentTransferredGb: job.status === 'success' ? 21 + index * 5 : 38 + index * 8,
      deltaPercent: job.status === 'success' ? 12 : 58,
      status: job.status === 'success' ? 'normal' : 'attention',
    }));
  }

  getDeltaFull(scope?: BackupQueryScope) {
    return this.jobsForScope(scope).map((job, index) => ({
      jobId: job.id,
      customerName: job.customerName,
      jobName: job.name,
      source: 'analytics_mock',
      baseline: 'latest_full',
      previousProcessedGb: 220 + index * 80,
      currentProcessedGb: job.status === 'failed' ? 390 + index * 80 : 245 + index * 80,
      deltaPercent: job.status === 'failed' ? 45 : 9,
      status: job.status === 'failed' ? 'anomaly' : 'normal',
    }));
  }

  getDeltaAnomalies(scope?: BackupQueryScope) {
    return [...this.getDeltaIncremental(scope), ...this.getDeltaFull(scope)]
      .filter((delta) => delta.status !== 'normal')
      .map((delta) => ({
        ...delta,
        severity: delta.status === 'anomaly' ? 'high' : 'medium',
        recommendation: 'Validar crescimento, alteracoes no workload e impacto na janela/capacidade.',
      }));
  }

  getRecoverabilityOverview(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const restorePoints = this.getRestorePoints(customerName);
    const restoreTests = this.getRestoreTests(customerName);
    const manualRestores = this.getManualRestores(scope);
    const validRestorePoints = restorePoints.filter((point) => point.valid).length;
    const validTests = restoreTests.filter((test) => test.status === 'success' && test.evidenceStatus === 'valid').length;

    return {
      customerName: customerName ?? 'Todos',
      source: 'analytics_mock',
      generatedAt: new Date().toISOString(),
      restorePoints: restorePoints.length,
      validRestorePoints,
      restoreTests: restoreTests.length,
      validRestoreTests: validTests,
      manualRestores: manualRestores.length,
      recoverabilityScore: restorePoints.length === 0
        ? 0
        : Math.round(((validRestorePoints + validTests) / Math.max(1, restorePoints.length + restoreTests.length)) * 100),
    };
  }

  getRecoverabilityGaps(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return [
      ...this.getRestorePoints(customerName)
        .filter((point) => !point.valid)
        .map((point) => ({
          id: `gap-rp-${point.workloadName}`,
          customerName: point.customerName,
          source: 'analytics_mock',
          type: 'restore_point',
          severity: 'high',
          title: 'Restore point fora do RPO ou invalido',
          evidence: `${point.workloadName} com restore point em ${point.restorePointAt}.`,
        })),
      ...this.getRestoreTests(customerName)
        .filter((test) => test.evidenceStatus !== 'valid')
        .map((test) => ({
          id: `gap-test-${test.id}`,
          customerName: test.customerName,
          source: 'analytics_mock',
          type: 'restore_test',
          severity: test.status === 'failed' ? 'critical' : 'medium',
          title: 'Teste de restore sem evidencia tecnica valida',
          evidence: `${test.workloadName} com status ${test.status} e evidencia ${test.evidenceStatus}.`,
        })),
    ];
  }

  getRecoverabilityEvidenceStatus(scope?: BackupQueryScope) {
    return this.getSureBackupTests(scope).map((test) => ({
      id: `evidence-status-${test.id}`,
      customerName: test.customerName,
      source: 'analytics_mock',
      workloadName: test.workloadName,
      status: test.evidenceStatus,
      valid: test.evidenceStatus === 'valid',
      required: test.evidenceRequired,
      lastTestedAt: test.testedAt,
    }));
  }

  getInsights(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);

    return [
      ...this.getRisks(customerName).map((risk) => ({
        id: `insight-risk-${risk.id}`,
        customerName: risk.customerName,
        source: 'analytics_mock',
        severity: risk.severity,
        title: risk.title,
        evidence: risk.mitigation,
        impact: risk.severity === 'critical' ? 'Pode afetar RPO/RTO e risco contratual.' : 'Pode degradar rotina operacional.',
        recommendation: risk.mitigation,
        confidence: 0.86,
      })),
      ...this.getBestPractices(scope).map((practice) => ({
        id: `insight-bp-${practice.id}`,
        customerName: practice.customerName,
        source: practice.source,
        severity: practice.severity,
        title: practice.title,
        evidence: practice.evidence,
        impact: 'Reduz conformidade e aumenta risco operacional.',
        recommendation: practice.recommendation,
        confidence: 0.78,
      })),
    ];
  }

  getBestPracticeInsights(scope?: BackupQueryScope) {
    return this.getInsights(scope).filter((insight) => insight.id.includes('bp-'));
  }

  getActionPlanCandidates(scope?: BackupQueryScope) {
    return this.getInsights(scope)
      .filter((insight) => ['critical', 'high'].includes(insight.severity))
      .map((insight) => ({
        id: `action-${insight.id}`,
        customerName: insight.customerName,
        sourceInsightId: insight.id,
        priority: insight.severity === 'critical' ? 'P1' : 'P2',
        title: insight.title,
        why: insight.impact,
        what: insight.recommendation,
        ownerSuggestion: 'Operacao Backup',
        status: 'candidate',
      }));
  }

  private filterByCustomer<T extends { customerName?: string }>(items: T[], customerName?: string) {
    if (!customerName?.trim()) {
      return items;
    }

    const normalized = customerName.trim().toLowerCase();
    return items.filter((item) => item.customerName?.toLowerCase() === normalized);
  }

  private scopedCustomerName(scope?: BackupQueryScope): string | undefined {
    if (scope?.customerName?.trim()) {
      return scope.customerName.trim();
    }

    if (scope?.customerId?.trim()) {
      return `Cliente ${scope.customerId.trim().slice(0, 8)}`;
    }

    return undefined;
  }

  private jobsForScope(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const jobs = this.getJobs(customerName);

    if (jobs.length > 0 || !customerName) {
      return jobs;
    }

    return [
      {
        id: `job-${this.slug(customerName)}-mock`,
        customerName,
        name: 'Job-Mock-Conta-Veeam',
        type: 'Backup',
        status: 'warning',
        schedule: 'Diario 22h',
        latestRunAt: this.hoursAgo(6),
      },
    ];
  }

  private jobRunsForScope(scope?: BackupQueryScope) {
    const customerName = this.scopedCustomerName(scope);
    const runs = this.getJobRuns(customerName);

    if (runs.length > 0 || !customerName) {
      return runs;
    }

    const job = this.jobsForScope(scope)[0];
    return [
      {
        id: `run-${this.slug(customerName)}-mock`,
        jobId: job.id,
        customerName,
        status: job.status,
        startedAt: this.hoursAgo(7),
        endedAt: this.hoursAgo(6),
        durationMinutes: 58,
        failureReason: 'Sessao mock criada para cliente sem coleta real.',
      },
    ];
  }

  private sessionsWithFallback(scope?: BackupQueryScope) {
    return this.getSessions(scope);
  }

  private slug(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private minutesAgo(minutes: number): string {
    return new Date(Date.now() - minutes * 60 * 1000).toISOString();
  }

  private hoursAgo(hours: number): string {
    return this.minutesAgo(hours * 60);
  }

  private daysAgo(days: number): string {
    return this.hoursAgo(days * 24);
  }

  private daysFromNow(days: number): string {
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  }
}
