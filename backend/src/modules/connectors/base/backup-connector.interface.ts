export type BackupConnectorConfig = {
  endpoint: string;
  username?: string | null;
  password?: string | null;
  apiVersion?: string | null;
  mockMode?: boolean;
};

export type BackupConnectorTestResult = {
  ok: boolean;
  source: 'veeam_vbr' | 'veeam_one';
  mode: 'mock' | 'real';
  message: string;
  checkedAt: string;
  details?: Record<string, unknown>;
};

export type RawJob = {
  externalId: string;
  name: string;
  status: 'success' | 'warning' | 'failed' | 'running' | 'not_run';
  customerName: string;
  serviceType: string;
  lastRunAt: string;
  durationMinutes: number;
  message?: string;
};

export type RawSession = {
  externalId: string;
  jobExternalId: string;
  status: RawJob['status'];
  startedAt: string;
  endedAt: string | null;
  failureReason?: string;
};

export type RawRepository = {
  externalId: string;
  name: string;
  type: string;
  capacityTb: number;
  usedTb: number;
  immutable: boolean;
  daysToFull: number;
};

export interface IBackupConnector {
  configure(config: BackupConnectorConfig): void;
  testConnection(config?: BackupConnectorConfig): Promise<BackupConnectorTestResult>;
  fetchJobs(since?: Date): Promise<RawJob[]>;
  fetchSessions(since?: Date): Promise<RawSession[]>;
  fetchRepositories(): Promise<RawRepository[]>;
  getLastSync(): Date | null;
}
