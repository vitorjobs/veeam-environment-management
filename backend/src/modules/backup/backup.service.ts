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

  private filterByCustomer<T extends { customerName?: string }>(items: T[], customerName?: string) {
    if (!customerName?.trim()) {
      return items;
    }

    const normalized = customerName.trim().toLowerCase();
    return items.filter((item) => item.customerName?.toLowerCase() === normalized);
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
