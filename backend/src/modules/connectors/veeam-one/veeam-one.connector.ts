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
export class VeeamOneConnector implements IBackupConnector {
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
        source: 'veeam_one',
        mode: 'real',
        message: 'Configuracao Veeam ONE ausente.',
        checkedAt,
      };
    }

    if (config.mockMode !== false) {
      return {
        ok: true,
        source: 'veeam_one',
        mode: 'mock',
        message: 'Conector Veeam ONE em modo mock. Alarmes e saude agregada retornam dados ficticios.',
        checkedAt,
        details: {
          tokenPath: '/api/token',
        },
      };
    }

    try {
      const response = await fetch(this.buildUrl(config.endpoint, '/api/token'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username: config.username ?? '',
          password: config.password ?? '',
        }),
      });

      return {
        ok: response.ok,
        source: 'veeam_one',
        mode: 'real',
        message: response.ok
          ? 'Conexao Veeam ONE autenticada com sucesso.'
          : `Falha ao autenticar no Veeam ONE. HTTP ${response.status}.`,
        checkedAt,
      };
    } catch (error) {
      return {
        ok: false,
        source: 'veeam_one',
        mode: 'real',
        message: error instanceof Error ? error.message : 'Falha desconhecida ao conectar no Veeam ONE.',
        checkedAt,
      };
    }
  }

  async fetchJobs(): Promise<RawJob[]> {
    this.lastSync = new Date();
    return [
      {
        externalId: 'one-protected-001',
        name: 'Protected workload coverage',
        status: 'success',
        customerName: 'Hospital Alfa',
        serviceType: 'Protected Data',
        lastRunAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
        durationMinutes: 5,
      },
    ];
  }

  async fetchSessions(): Promise<RawSession[]> {
    this.lastSync = new Date();
    return [
      {
        externalId: 'one-task-001',
        jobExternalId: 'one-protected-001',
        status: 'warning',
        startedAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
        endedAt: new Date(Date.now() - 58 * 60 * 1000).toISOString(),
        failureReason: 'Alarme ficticio: best practice pendente.',
      },
    ];
  }

  async fetchRepositories(): Promise<RawRepository[]> {
    this.lastSync = new Date();
    return [
      {
        externalId: 'one-capacity-001',
        name: 'Capacity Overview',
        type: 'Aggregated',
        capacityTb: 184,
        usedTb: 140,
        immutable: true,
        daysToFull: 92,
      },
    ];
  }

  getLastSync(): Date | null {
    return this.lastSync;
  }

  async fetchAlarms() {
    this.lastSync = new Date();
    return [
      {
        externalId: 'one-alarm-001',
        severity: 'high',
        customerName: 'Industria Beta',
        title: 'Repositorio acima de 90% de uso',
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      },
      {
        externalId: 'one-alarm-002',
        severity: 'medium',
        customerName: 'Varejo Delta',
        title: 'Job com warning recorrente',
        createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }

  private buildUrl(endpoint: string, path: string): string {
    const baseUrl = endpoint.startsWith('http') ? endpoint : `https://${endpoint}`;
    return `${baseUrl.replace(/\/$/, '')}${path}`;
  }
}
