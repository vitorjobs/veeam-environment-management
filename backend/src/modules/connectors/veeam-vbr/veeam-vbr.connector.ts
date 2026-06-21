import { Injectable } from '@nestjs/common';
import {
  BackupConnectorConfig,
  BackupConnectorTestResult,
  IBackupConnector,
  RawJob,
  RawRepository,
  RawSession,
} from '../base/backup-connector.interface';

@Injectable()
export class VeeamVbrConnector implements IBackupConnector {
  private config: BackupConnectorConfig | null = null;
  private lastSync: Date | null = null;

  configure(config: BackupConnectorConfig): void {
    this.config = config;
  }

  async testConnection(config = this.config): Promise<BackupConnectorTestResult> {
    const checkedAt = new Date().toISOString();

    if (!config) {
      return {
        ok: false,
        source: 'veeam_vbr',
        mode: 'real',
        message: 'Configuracao VBR ausente.',
        checkedAt,
      };
    }

    if (config.mockMode !== false) {
      return {
        ok: true,
        source: 'veeam_vbr',
        mode: 'mock',
        message: 'Conector VBR em modo mock. Dados ficticios ativos ate credenciais reais serem informadas.',
        checkedAt,
        details: {
          tokenPath: '/api/oauth2/token',
          apiVersion: config.apiVersion ?? '1.3-rev1',
        },
      };
    }

    try {
      const response = await fetch(this.buildUrl(config.endpoint, '/api/oauth2/token'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'x-api-version': config.apiVersion ?? '1.3-rev1',
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username: config.username ?? '',
          password: config.password ?? '',
        }),
      });

      return {
        ok: response.ok,
        source: 'veeam_vbr',
        mode: 'real',
        message: response.ok
          ? 'Conexao VBR autenticada com sucesso.'
          : `Falha ao autenticar no VBR. HTTP ${response.status}.`,
        checkedAt,
      };
    } catch (error) {
      return {
        ok: false,
        source: 'veeam_vbr',
        mode: 'real',
        message: error instanceof Error ? error.message : 'Falha desconhecida ao conectar no VBR.',
        checkedAt,
      };
    }
  }

  async fetchJobs(): Promise<RawJob[]> {
    this.lastSync = new Date();
    return [
      {
        externalId: 'vbr-job-001',
        name: 'SQL-Producao-Diario',
        status: 'success',
        customerName: 'Hospital Alfa',
        serviceType: 'Backup VM',
        lastRunAt: new Date(Date.now() - 36 * 60 * 1000).toISOString(),
        durationMinutes: 42,
      },
      {
        externalId: 'vbr-job-002',
        name: 'ERP-Financeiro-Replica',
        status: 'failed',
        customerName: 'Industria Beta',
        serviceType: 'Replica',
        lastRunAt: new Date(Date.now() - 98 * 60 * 1000).toISOString(),
        durationMinutes: 17,
        message: 'Falha ficticia: snapshot bloqueado no hypervisor.',
      },
      {
        externalId: 'vbr-job-003',
        name: 'Arquivos-Criticos-Backup',
        status: 'warning',
        customerName: 'Varejo Delta',
        serviceType: 'Backup Agent',
        lastRunAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        durationMinutes: 88,
        message: 'Aviso ficticio: workload com arquivos ignorados.',
      },
    ];
  }

  async fetchSessions(): Promise<RawSession[]> {
    this.lastSync = new Date();
    return [
      {
        externalId: 'vbr-session-001',
        jobExternalId: 'vbr-job-001',
        status: 'success',
        startedAt: new Date(Date.now() - 78 * 60 * 1000).toISOString(),
        endedAt: new Date(Date.now() - 36 * 60 * 1000).toISOString(),
      },
      {
        externalId: 'vbr-session-002',
        jobExternalId: 'vbr-job-002',
        status: 'failed',
        startedAt: new Date(Date.now() - 115 * 60 * 1000).toISOString(),
        endedAt: new Date(Date.now() - 98 * 60 * 1000).toISOString(),
        failureReason: 'Snapshot bloqueado no hypervisor.',
      },
    ];
  }

  async fetchRepositories(): Promise<RawRepository[]> {
    this.lastSync = new Date();
    return [
      {
        externalId: 'vbr-repo-001',
        name: 'Repo-Linux-Immutable-01',
        type: 'Hardened Linux',
        capacityTb: 120,
        usedTb: 82,
        immutable: true,
        daysToFull: 146,
      },
      {
        externalId: 'vbr-repo-002',
        name: 'Repo-NAS-Legado-02',
        type: 'SMB',
        capacityTb: 64,
        usedTb: 58,
        immutable: false,
        daysToFull: 41,
      },
    ];
  }

  getLastSync(): Date | null {
    return this.lastSync;
  }

  private buildUrl(endpoint: string, path: string): string {
    const baseUrl = endpoint.startsWith('http') ? endpoint : `https://${endpoint}`;
    return `${baseUrl.replace(/\/$/, '')}${path}`;
  }
}
