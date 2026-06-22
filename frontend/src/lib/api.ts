export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  tenantId: string;
  tenantName?: string;
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

export type CustomerCriticality = 'critical' | 'high' | 'medium' | 'low';
export type MonitoringStatus = 'mock' | 'configured' | 'connected' | 'failed' | 'disabled';
export type MonitoringType = 'veeam_vbr' | 'veeam_one';

export type CustomerMonitoring = {
  id: string;
  type: MonitoringType;
  name: string;
  endpoint: string;
  apiVersion: string | null;
  username: string | null;
  credentialPreview: string | null;
  status: MonitoringStatus;
  mockMode: boolean;
  enabled: boolean;
  collectionIntervalMinutes: number;
  lastTestedAt: string | null;
  lastSyncAt: string | null;
};

export type CustomerSla = {
  id: string;
  severity: CustomerCriticality;
  severityLabel: string;
  serviceType: string;
  responseMinutes: number | null;
  responseLabel: string;
  resolutionMinutes: number | null;
  resolutionLabel: string;
  rpoMinutes: number | null;
  rpoLabel: string;
  rtoMinutes: number | null;
  rtoLabel: string;
  businessHours: string;
  isSensitive: boolean;
};

export type CustomerContract = {
  id: string;
  name: string;
  serviceScope: string | null;
  startDate: string;
  endDate: string | null;
  hasPenalty: boolean;
  penaltyNotes: string | null;
  isActive: boolean;
};

export type CriticalAsset = {
  id: string;
  name: string;
  assetType: string;
  serviceName: string;
  criticality: CustomerCriticality;
  criticalityLabel: string;
  rpoMinutes: number | null;
  rpoLabel: string;
  rtoMinutes: number | null;
  rtoLabel: string;
};

export type CustomerSummary = {
  id: string;
  name: string;
  segment: string | null;
  criticality: CustomerCriticality;
  criticalityLabel: string;
  serviceWindow: string;
  differentiatedService: boolean;
  hasServiceCatalog: boolean;
  hasPriorityMatrix: boolean;
  hasOfficialSeverity: boolean;
  monthlyReports: boolean;
  periodicMeetings: boolean;
  slaMeasurementMethod: string | null;
  slaValidator: string | null;
  contracts: CustomerContract[];
  slas: CustomerSla[];
  criticalAssets: CriticalAsset[];
  monitorings: CustomerMonitoring[];
  metrics: {
    tickets: number;
    criticalIncidents: number;
    recurrentProblems: number;
    bsr: number;
    mttrLabel: string;
    operationBias: string;
  };
};

export type CountItem = {
  name: string;
  label: string;
  total: number;
};

export type MonitoredService = {
  id: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  assetName: string;
  criticality: CustomerCriticality;
  criticalityLabel: string;
  latestStatus: 'success' | 'warning' | 'failed';
  source: string;
};

export type SlaMatrixItem = {
  customerId: string;
  customerName: string;
  severity: CustomerCriticality;
  severityLabel: string;
  serviceType: string;
  responseLabel: string;
  resolutionLabel: string;
  rpoLabel: string;
  rtoLabel: string;
  businessHours: string;
  isSensitive: boolean;
  hasPenalty: boolean;
};

export type SeverityMatrixItem = {
  severity: CustomerCriticality;
  label: string;
  definition: string;
  responseTarget: string;
  resolutionTarget: string;
  priority: string;
};

export type PriorityMatrixItem = {
  impact: string;
  urgency: string;
  priority: string;
  handling: string;
};

export type ContractRisk = {
  customerId: string;
  customerName: string;
  contractName: string;
  hasPenalty: boolean;
  sensitiveSlas: number;
  riskLevel: 'alto' | 'medio' | 'baixo';
  attention: string;
};

export type Bottleneck = {
  title: string;
  severity: 'alto' | 'medio' | 'baixo';
  detail: string;
};

export type CustomerManagementOverview = {
  generatedAt: string;
  operationMap: {
    totalCustomers: number;
    totalContracts: number;
    totalCriticalAssets: number;
    monitoredServices: number;
    activeMonitorings: number;
    criticalCustomers: number;
    differentiatedCustomers: number;
    highRiskContracts: number;
    sensitiveSlas: number;
    monthlyReports: number;
    periodicMeetings: number;
    slaCoveragePercent: number;
    serviceWindows: CountItem[];
    criticalities: CountItem[];
  };
  customers: CustomerSummary[];
  monitoredServices: MonitoredService[];
  criticalities: Array<{
    level: CustomerCriticality;
    label: string;
    customers: number;
    assets: number;
    incidentDefinition: string;
  }>;
  slaMatrix: SlaMatrixItem[];
  severityMatrix: SeverityMatrixItem[];
  priorityMatrix: PriorityMatrixItem[];
  contractRisks: ContractRisk[];
  reportAttentionPoints: string[];
  bottlenecks: Bottleneck[];
  dashboards: {
    mostCriticalCustomers: Array<{
      customerId: string;
      customerName: string;
      criticality: CustomerCriticality;
      tickets: number;
      criticalIncidents: number;
      recurrentProblems: number;
      preventiveActions: number;
      reactiveActions: number;
      bsr: number;
      mttrMinutes: number;
    }>;
    volumeByHour: Array<{ hour: string; total: number }>;
    incidentTypes: Array<{ type: string; total: number }>;
    recurrentProblems: Array<{ problem: string; total: number }>;
    mostActivatedCustomers: Array<{ customerId: string; customerName: string; total: number }>;
    criticalIncidentsByCustomer: Array<{ customerId: string; customerName: string; total: number }>;
    sensitiveSlaCustomers: Array<{ customerId: string; customerName: string; sensitiveSlas: number; bsr: number }>;
    volumeAverages: {
      daily: number;
      weekly: number;
      monthly: number;
    };
    reactiveVsPreventive: Array<{
      customerId: string;
      customerName: string;
      reactive: number;
      preventive: number;
      bias: 'reativa' | 'preventiva';
    }>;
  };
};

export type CreateCustomerMonitoringPayload = {
  name?: string;
  vbr?: {
    endpoint?: string;
    username?: string;
    password?: string;
    apiVersion?: string;
  };
  one?: {
    endpoint?: string;
    username?: string;
    password?: string;
  };
  mockMode?: boolean;
  collectionIntervalMinutes?: number;
};

export type CustomerPayload = {
  name: string;
  segment?: string | null;
  criticality?: CustomerCriticality;
  serviceWindow?: string;
  differentiatedService?: boolean;
  hasServiceCatalog?: boolean;
  hasPriorityMatrix?: boolean;
  hasOfficialSeverity?: boolean;
  monthlyReports?: boolean;
  periodicMeetings?: boolean;
  slaMeasurementMethod?: string | null;
  slaValidator?: string | null;
};

export type CustomerContractPayload = {
  name: string;
  serviceScope?: string | null;
  startDate: string;
  endDate?: string | null;
  hasPenalty?: boolean;
  penaltyNotes?: string | null;
  isActive?: boolean;
};

export type CustomerSlaPayload = {
  contractId?: string | null;
  severity: CustomerCriticality;
  serviceType: string;
  responseMinutes?: number | null;
  resolutionMinutes?: number | null;
  rpoMinutes?: number | null;
  rtoMinutes?: number | null;
  businessHours?: string;
  isSensitive?: boolean;
  measurementNotes?: string | null;
};

export type CriticalAssetPayload = {
  name: string;
  assetType: string;
  serviceName: string;
  criticality?: CustomerCriticality;
  rpoMinutes?: number | null;
  rtoMinutes?: number | null;
};

export type UpdateMonitoringPayload = {
  name?: string;
  endpoint?: string;
  username?: string;
  password?: string;
  apiVersion?: string;
  mockMode?: boolean;
  enabled?: boolean;
  collectionIntervalMinutes?: number;
};

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/v1';

async function parseResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data
        ? String((data as { message: string }).message)
        : fallbackMessage;
    throw new Error(message);
  }

  return data as T;
}

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  return parseResponse<LoginResponse>(response, 'Falha ao autenticar.');
}

export async function meRequest(token: string): Promise<AuthUser> {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return parseResponse<AuthUser>(response, 'Sessao invalida.');
}

export async function apiRequest<T>(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  return parseResponse<T>(response, 'Falha ao consultar API.');
}

export function getCustomerManagementOverview(token: string) {
  return apiRequest<CustomerManagementOverview>(token, '/customers/management-overview');
}

export function getCustomers(token: string) {
  return apiRequest<CustomerSummary[]>(token, '/customers');
}

export function getCustomer(token: string, customerId: string) {
  return apiRequest<CustomerSummary>(token, `/customers/${customerId}`);
}

export function getSingleCustomerManagementOverview(token: string, customerId: string) {
  return apiRequest<CustomerManagementOverview>(token, `/customers/${customerId}/management-overview`);
}

export function createCustomer(token: string, payload: CustomerPayload) {
  return apiRequest<CustomerSummary>(token, '/customers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCustomer(token: string, customerId: string, payload: Partial<CustomerPayload>) {
  return apiRequest<CustomerSummary>(token, `/customers/${customerId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteCustomer(token: string, customerId: string) {
  return apiRequest<{ id: string; removed: boolean }>(token, `/customers/${customerId}`, {
    method: 'DELETE',
  });
}

export function createCustomerContract(
  token: string,
  customerId: string,
  payload: CustomerContractPayload,
) {
  return apiRequest<CustomerContract>(token, `/customers/${customerId}/contracts`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCustomerContract(
  token: string,
  customerId: string,
  contractId: string,
  payload: Partial<CustomerContractPayload>,
) {
  return apiRequest<CustomerContract>(token, `/customers/${customerId}/contracts/${contractId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteCustomerContract(token: string, customerId: string, contractId: string) {
  return apiRequest<{ id: string; removed: boolean }>(
    token,
    `/customers/${customerId}/contracts/${contractId}`,
    { method: 'DELETE' },
  );
}

export function createCustomerSla(token: string, customerId: string, payload: CustomerSlaPayload) {
  return apiRequest<CustomerSla>(token, `/customers/${customerId}/slas`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCustomerSla(
  token: string,
  customerId: string,
  slaId: string,
  payload: Partial<CustomerSlaPayload>,
) {
  return apiRequest<CustomerSla>(token, `/customers/${customerId}/slas/${slaId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteCustomerSla(token: string, customerId: string, slaId: string) {
  return apiRequest<{ id: string; removed: boolean }>(token, `/customers/${customerId}/slas/${slaId}`, {
    method: 'DELETE',
  });
}

export function createCriticalAsset(token: string, customerId: string, payload: CriticalAssetPayload) {
  return apiRequest<CriticalAsset>(token, `/customers/${customerId}/assets`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCriticalAsset(
  token: string,
  customerId: string,
  assetId: string,
  payload: Partial<CriticalAssetPayload>,
) {
  return apiRequest<CriticalAsset>(token, `/customers/${customerId}/assets/${assetId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteCriticalAsset(token: string, customerId: string, assetId: string) {
  return apiRequest<{ id: string; removed: boolean }>(token, `/customers/${customerId}/assets/${assetId}`, {
    method: 'DELETE',
  });
}

export function createCustomerMonitoring(
  token: string,
  customerId: string,
  payload: CreateCustomerMonitoringPayload,
) {
  return apiRequest(token, `/customers/${customerId}/monitorings`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCustomerMonitoring(
  token: string,
  customerId: string,
  monitoringId: string,
  payload: UpdateMonitoringPayload,
) {
  return apiRequest(token, `/customers/${customerId}/monitorings/${monitoringId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteCustomerMonitoring(
  token: string,
  customerId: string,
  monitoringId: string,
) {
  return apiRequest<{ id: string; removed: boolean }>(
    token,
    `/customers/${customerId}/monitorings/${monitoringId}`,
    { method: 'DELETE' },
  );
}

export type BackupJob = {
  id: string;
  customerName: string;
  name: string;
  type: string;
  status: string;
  schedule: string;
  latestRunAt: string;
};

export type BackupLatestStatus = {
  generatedAt: string;
  totals: {
    success: number;
    warning: number;
    failed: number;
    running: number;
    notRun: number;
  };
  queue: BackupJob[];
};

export type BackupKpiOverview = {
  generatedAt: string;
  bsr: number;
  rpoCompliance: number;
  rtoCompliance: number;
  restoreSuccessRate: number;
  mttrMinutes: number;
  capacityMarginDays: number;
  compliance32110: number;
  source: string;
};

export type BackupRepository = {
  id: string;
  customerName: string;
  name: string;
  customerScope: string;
  capacityTb: number;
  usedTb: number;
  usedPercent: number;
  immutable: boolean;
  daysToFull: number;
};

export type BackupCapacityForecast = {
  repositoryId: string;
  name: string;
  customerName: string;
  daysToFull: number;
  forecastStatus: 'at_risk' | 'healthy';
  projectedFullDate: string;
};

export type BackupRecurrentFailure = {
  customerName: string;
  jobName: string;
  occurrences: number;
  probableCause: string;
  recommendedAction: string;
};

export type BackupAlarm = {
  id: string;
  source: string;
  customerName: string;
  severity: string;
  title: string;
  createdAt: string;
};

export type BackupRisk = {
  id: string;
  severity: string;
  customerName: string;
  title: string;
  mitigation: string;
};

export type BackupRestoreTest = {
  id: string;
  customerName: string;
  workloadName: string;
  status: string;
  testedAt: string | null;
  evidenceRequired: boolean;
  evidenceStatus: string;
};

export type BackupEvidence = {
  id: string;
  tenantId: string;
  type: string;
  customerName: string;
  description: string;
  createdAt: string;
  source: string;
};

export type BackupComplianceReport = {
  period: string;
  kpis: BackupKpiOverview;
  restoreTests: BackupRestoreTest[];
  risks: BackupRisk[];
  source: string;
};

export type BackupDailySummary = {
  date: string;
  summary: string;
  queue: BackupJob[];
  risks: BackupRisk[];
};

export type BackupMonthlyCapacity = {
  period: string;
  repositories: BackupRepository[];
  forecast: BackupCapacityForecast[];
  attention: string;
};

export type BackupAdvancedAnalysis = {
  proxies: Array<{
    id: string;
    customerName: string;
    name: string;
    source: string;
    transportMode: string;
    status: string;
    activeTasks: number;
    maxTasks: number;
    bottleneck: string;
  }>;
  mountServers: Array<{
    id: string;
    customerName: string;
    name: string;
    source: string;
    repositoryName: string;
    status: string;
    defaultServer: boolean;
  }>;
  services: Array<{
    id: string;
    customerName: string;
    source: string;
    name: string;
    status: string;
    message: string;
  }>;
  jobStates: Array<{
    jobId: string;
    customerName: string;
    name: string;
    source: string;
    state: string;
    enabled: boolean;
    retryAvailable: boolean;
    latestRunAt: string;
  }>;
  sessions: Array<{
    id: string;
    jobId: string;
    customerName: string;
    status: string;
    durationMinutes: number;
    bottleneck: string;
    processedGb: number;
    readGb: number;
    transferredGb: number;
    failureReason?: string;
  }>;
  bottlenecks: Array<{
    id: string;
    jobId: string;
    customerName: string;
    jobName: string;
    severity: string;
    bottleneck: string;
    evidence: string;
    recommendation: string;
  }>;
  deltaAnomalies: Array<{
    jobId: string;
    customerName: string;
    jobName: string;
    baseline: string;
    deltaPercent: number;
    status: string;
    severity: string;
    recommendation: string;
  }>;
  recoverability: {
    customerName: string;
    restorePoints: number;
    validRestorePoints: number;
    restoreTests: number;
    validRestoreTests: number;
    manualRestores: number;
    recoverabilityScore: number;
  };
  recoverabilityGaps: Array<{
    id: string;
    customerName: string;
    type: string;
    severity: string;
    title: string;
    evidence: string;
  }>;
  insights: Array<{
    id: string;
    customerName: string;
    source: string;
    severity: string;
    title: string;
    evidence: string;
    impact: string;
    recommendation: string;
    confidence: number;
  }>;
  actionCandidates: Array<{
    id: string;
    customerName: string;
    priority: string;
    title: string;
    why: string;
    what: string;
    ownerSuggestion: string;
    status: string;
  }>;
};

function backupQuery(customerName?: string) {
  return customerName ? `?customerName=${encodeURIComponent(customerName)}` : '';
}

function advancedBackupQuery(customerName?: string, customerId?: string, monitoringId?: string) {
  const params = new URLSearchParams();
  if (customerName) params.set('customerName', customerName);
  if (customerId) params.set('customerId', customerId);
  if (monitoringId) params.set('monitoringId', monitoringId);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function getBackupLatestStatus(token: string, customerName?: string) {
  return apiRequest<BackupLatestStatus>(token, `/backup/job-runs/latest-status${backupQuery(customerName)}`);
}

export function getBackupJobs(token: string, customerName?: string) {
  return apiRequest<BackupJob[]>(token, `/backup/jobs${backupQuery(customerName)}`);
}

export function getBackupKpiOverview(token: string, customerName?: string) {
  return apiRequest<BackupKpiOverview>(token, `/backup/kpis/overview${backupQuery(customerName)}`);
}

export function getBackupRepositories(token: string, customerName?: string) {
  return apiRequest<BackupRepository[]>(token, `/backup/repositories${backupQuery(customerName)}`);
}

export function getBackupCapacityForecast(token: string, customerName?: string) {
  return apiRequest<BackupCapacityForecast[]>(token, `/backup/capacity/forecast${backupQuery(customerName)}`);
}

export function getBackupRecurrentFailures(token: string, customerName?: string) {
  return apiRequest<BackupRecurrentFailure[]>(token, `/backup/failures/recurrent${backupQuery(customerName)}`);
}

export function getBackupAlarms(token: string, customerName?: string) {
  return apiRequest<BackupAlarm[]>(token, `/backup/alarms${backupQuery(customerName)}`);
}

export function getBackupRisks(token: string, customerName?: string) {
  return apiRequest<BackupRisk[]>(token, `/backup/risks${backupQuery(customerName)}`);
}

export function getBackupRestoreTests(token: string, customerName?: string) {
  return apiRequest<BackupRestoreTest[]>(token, `/backup/restore-tests${backupQuery(customerName)}`);
}

export function getBackupEvidence(token: string) {
  return apiRequest<BackupEvidence[]>(token, '/backup/evidence');
}

export function getBackupComplianceReport(token: string, customerName?: string) {
  return apiRequest<BackupComplianceReport>(token, `/backup/reports/compliance${backupQuery(customerName)}`);
}

export function getBackupDailySummary(token: string, customerName?: string) {
  return apiRequest<BackupDailySummary>(token, `/backup/reports/daily-summary${backupQuery(customerName)}`);
}

export function getBackupMonthlyCapacity(token: string, customerName?: string) {
  return apiRequest<BackupMonthlyCapacity>(token, `/backup/reports/monthly-capacity${backupQuery(customerName)}`);
}

export async function getBackupAdvancedAnalysis(
  token: string,
  customerName?: string,
  customerId?: string,
  monitoringId?: string,
): Promise<BackupAdvancedAnalysis> {
  const query = advancedBackupQuery(customerName, customerId, monitoringId);
  const [
    proxies,
    mountServers,
    services,
    jobStates,
    sessions,
    bottlenecks,
    deltaAnomalies,
    recoverability,
    recoverabilityGaps,
    insights,
    actionCandidates,
  ] = await Promise.all([
    apiRequest<BackupAdvancedAnalysis['proxies']>(token, `/backup/infrastructure/proxies${query}`),
    apiRequest<BackupAdvancedAnalysis['mountServers']>(token, `/backup/infrastructure/mount-servers${query}`),
    apiRequest<BackupAdvancedAnalysis['services']>(token, `/backup/infrastructure/services${query}`),
    apiRequest<BackupAdvancedAnalysis['jobStates']>(token, `/backup/jobs/states${query}`),
    apiRequest<BackupAdvancedAnalysis['sessions']>(token, `/backup/sessions${query}`),
    apiRequest<BackupAdvancedAnalysis['bottlenecks']>(token, `/backup/performance/bottlenecks${query}`),
    apiRequest<BackupAdvancedAnalysis['deltaAnomalies']>(token, `/backup/analytics/delta/anomalies${query}`),
    apiRequest<BackupAdvancedAnalysis['recoverability']>(token, `/backup/recoverability/overview${query}`),
    apiRequest<BackupAdvancedAnalysis['recoverabilityGaps']>(token, `/backup/recoverability/gaps${query}`),
    apiRequest<BackupAdvancedAnalysis['insights']>(token, `/backup/insights${query}`),
    apiRequest<BackupAdvancedAnalysis['actionCandidates']>(token, `/backup/insights/action-plan-candidates${query}`),
  ]);

  return {
    proxies,
    mountServers,
    services,
    jobStates,
    sessions,
    bottlenecks,
    deltaAnomalies,
    recoverability,
    recoverabilityGaps,
    insights,
    actionCandidates,
  };
}
