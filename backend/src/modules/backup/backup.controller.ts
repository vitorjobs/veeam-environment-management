import { BadRequestException, Body, Controller, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { BackupQueryScope, BackupService } from './backup.service';
import { CreateBackupEvidenceDto } from './dto/create-backup-evidence.dto';

@ApiTags('Backup')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Get('environments')
  @ApiOperation({ summary: 'Listar ambientes de backup' })
  environments(@Query('customerName') customerName?: string) {
    return this.backupService.getEnvironments(customerName);
  }

  @Get('workloads')
  @ApiOperation({ summary: 'Listar workloads protegidos' })
  workloads(@Query('customerName') customerName?: string) {
    return this.backupService.getWorkloads(customerName);
  }

  @Get('policies')
  @ApiOperation({ summary: 'Listar politicas de backup' })
  policies() {
    return this.backupService.getPolicies();
  }

  @Get('jobs/states')
  @ApiOperation({ summary: 'Listar estados tecnicos dos jobs por cliente' })
  jobStates(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getJobStates(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('jobs')
  @ApiOperation({ summary: 'Listar jobs de backup' })
  jobs(@Query('customerName') customerName?: string) {
    return this.backupService.getJobs(customerName);
  }

  @Get('jobs/:jobId/configuration')
  @ApiOperation({ summary: 'Obter configuracao tecnica de um job' })
  jobConfiguration(
    @Param('jobId') jobId: string,
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getJobConfiguration(
      jobId,
      this.requireScope({ customerName, customerId, monitoringId }),
    );
  }

  @Get('repositories')
  @ApiOperation({ summary: 'Listar repositorios de backup' })
  repositories(@Query('customerName') customerName?: string) {
    return this.backupService.getRepositories(customerName);
  }

  @Get('repositories/states')
  @ApiOperation({ summary: 'Listar estados tecnicos dos repositorios por cliente' })
  repositoryStates(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getRepositoryStates(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('infrastructure/proxies')
  @ApiOperation({ summary: 'Listar proxies Veeam por cliente' })
  infrastructureProxies(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getInfrastructureProxies(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('infrastructure/mount-servers')
  @ApiOperation({ summary: 'Listar mount servers Veeam por cliente' })
  infrastructureMountServers(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getInfrastructureMountServers(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('infrastructure/servers')
  @ApiOperation({ summary: 'Listar servidores e infraestrutura Veeam por cliente' })
  infrastructureServers(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getInfrastructureServers(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('infrastructure/services')
  @ApiOperation({ summary: 'Listar saude dos servicos Veeam por cliente' })
  infrastructureServices(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getInfrastructureServices(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('job-runs')
  @ApiOperation({ summary: 'Listar execucoes de jobs' })
  jobRuns(@Query('customerName') customerName?: string) {
    return this.backupService.getJobRuns(customerName);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Listar sessoes tecnicas VBR/ONE por cliente' })
  sessions(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getSessions(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('task-sessions')
  @ApiOperation({ summary: 'Listar task sessions tecnicas VBR/ONE por cliente' })
  taskSessions(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getTaskSessions(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('job-runs/latest-status')
  @ApiOperation({ summary: 'Obter ultimo status consolidado dos jobs' })
  latestStatus(@Query('customerName') customerName?: string) {
    return this.backupService.getLatestStatus(customerName);
  }

  @Get('failures/recurrent')
  @ApiOperation({ summary: 'Listar falhas recorrentes' })
  recurrentFailures(@Query('customerName') customerName?: string) {
    return this.backupService.getRecurrentFailures(customerName);
  }

  @Get('jobs/not-run')
  @ApiOperation({ summary: 'Listar jobs sem execucao dentro da janela esperada' })
  jobsNotRun(@Query('customerName') customerName?: string) {
    return this.backupService.getJobsNotRun(customerName);
  }

  @Get('jobs/window-compliance')
  @ApiOperation({ summary: 'Listar aderencia dos jobs a janela esperada por cliente' })
  windowCompliance(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getWindowCompliance(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('alarms')
  @ApiOperation({ summary: 'Listar alarmes Veeam ONE' })
  alarms(@Query('customerName') customerName?: string) {
    return this.backupService.getAlarms(customerName);
  }

  @Get('logs/failures')
  @ApiOperation({ summary: 'Listar logs de falha normalizados por cliente' })
  failureLogs(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getFailureLogs(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('best-practices')
  @ApiOperation({ summary: 'Listar boas praticas pendentes por cliente' })
  bestPractices(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getBestPractices(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('security/events')
  @ApiOperation({ summary: 'Listar eventos de seguranca Veeam por cliente' })
  securityEvents(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getSecurityEvents(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('capacity/repositories')
  @ApiOperation({ summary: 'Listar capacidade de repositorios' })
  capacityRepositories(@Query('customerName') customerName?: string) {
    return this.backupService.getRepositories(customerName);
  }

  @Get('capacity/forecast')
  @ApiOperation({ summary: 'Listar previsao de esgotamento de capacidade' })
  capacityForecast(@Query('customerName') customerName?: string) {
    return this.backupService.getCapacityForecast(customerName);
  }

  @Get('restore-points')
  @ApiOperation({ summary: 'Listar restore points' })
  restorePoints(@Query('customerName') customerName?: string) {
    return this.backupService.getRestorePoints(customerName);
  }

  @Get('restore-tests')
  @ApiOperation({ summary: 'Listar testes de restore' })
  restoreTests(@Query('customerName') customerName?: string) {
    return this.backupService.getRestoreTests(customerName);
  }

  @Get('restore-tests/surebackup')
  @ApiOperation({ summary: 'Listar testes SureBackup por cliente' })
  sureBackupTests(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getSureBackupTests(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('restores/manual')
  @ApiOperation({ summary: 'Listar restores manuais auditaveis por cliente' })
  manualRestores(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getManualRestores(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('performance/throughput')
  @ApiOperation({ summary: 'Listar metricas de throughput por cliente' })
  performanceThroughput(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getPerformanceThroughput(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('performance/efficiency')
  @ApiOperation({ summary: 'Listar eficiencia de compressao e deduplicacao por cliente' })
  performanceEfficiency(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getPerformanceEfficiency(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('performance/bottlenecks')
  @ApiOperation({ summary: 'Listar gargalos de performance por cliente' })
  performanceBottlenecks(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getPerformanceBottlenecks(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('performance/trends')
  @ApiOperation({ summary: 'Listar tendencia de performance por cliente' })
  performanceTrends(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getPerformanceTrends(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('kpis/overview')
  @ApiOperation({ summary: 'Obter KPIs consolidados de backup' })
  kpiOverview(@Query('customerName') customerName?: string) {
    return this.backupService.getKpiOverview(customerName);
  }

  @Get('kpis/success-rate')
  @ApiOperation({ summary: 'Obter Backup Success Rate' })
  successRate(@Query('customerName') customerName?: string) {
    return { value: this.backupService.getKpiOverview(customerName).bsr, unit: 'percent', source: 'mock' };
  }

  @Get('kpis/rpo-compliance')
  @ApiOperation({ summary: 'Obter aderencia de RPO' })
  rpoCompliance(@Query('customerName') customerName?: string) {
    return { value: this.backupService.getKpiOverview(customerName).rpoCompliance, unit: 'percent', source: 'mock' };
  }

  @Get('kpis/rto-compliance')
  @ApiOperation({ summary: 'Obter aderencia de RTO' })
  rtoCompliance(@Query('customerName') customerName?: string) {
    return { value: this.backupService.getKpiOverview(customerName).rtoCompliance, unit: 'percent', source: 'mock' };
  }

  @Get('kpis/restore-success-rate')
  @ApiOperation({ summary: 'Obter Restore Success Rate' })
  restoreSuccessRate(@Query('customerName') customerName?: string) {
    return {
      value: this.backupService.getKpiOverview(customerName).restoreSuccessRate,
      unit: 'percent',
      source: 'mock',
    };
  }

  @Get('kpis/mttr')
  @ApiOperation({ summary: 'Obter MTTR de falhas de backup' })
  mttr(@Query('customerName') customerName?: string) {
    return { value: this.backupService.getKpiOverview(customerName).mttrMinutes, unit: 'minutes', source: 'mock' };
  }

  @Get('risks')
  @ApiOperation({ summary: 'Listar riscos operacionais de backup' })
  risks(@Query('customerName') customerName?: string) {
    return this.backupService.getRisks(customerName);
  }

  @Get('analytics/delta/incremental')
  @ApiOperation({ summary: 'Comparar delta entre ultimo incremental e estado atual' })
  deltaIncremental(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getDeltaIncremental(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('analytics/delta/full')
  @ApiOperation({ summary: 'Comparar delta entre ultimo full e estado atual' })
  deltaFull(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getDeltaFull(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('analytics/delta/anomalies')
  @ApiOperation({ summary: 'Listar anomalias de delta por cliente' })
  deltaAnomalies(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getDeltaAnomalies(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('recoverability/overview')
  @ApiOperation({ summary: 'Obter visao de recuperabilidade por cliente' })
  recoverabilityOverview(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getRecoverabilityOverview(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('recoverability/gaps')
  @ApiOperation({ summary: 'Listar gaps de recuperabilidade por cliente' })
  recoverabilityGaps(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getRecoverabilityGaps(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('recoverability/evidence-status')
  @ApiOperation({ summary: 'Listar status de evidencias de recuperabilidade por cliente' })
  recoverabilityEvidenceStatus(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getRecoverabilityEvidenceStatus(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('insights')
  @ApiOperation({ summary: 'Listar insights de analise Veeam por cliente' })
  insights(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getInsights(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('insights/best-practices')
  @ApiOperation({ summary: 'Listar insights de boas praticas por cliente' })
  bestPracticeInsights(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getBestPracticeInsights(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('insights/action-plan-candidates')
  @ApiOperation({ summary: 'Listar candidatos a plano de acao por cliente' })
  actionPlanCandidates(
    @Query('customerName') customerName?: string,
    @Query('customerId') customerId?: string,
    @Query('monitoringId') monitoringId?: string,
  ) {
    return this.backupService.getActionPlanCandidates(this.requireScope({ customerName, customerId, monitoringId }));
  }

  @Get('evidence')
  @ApiOperation({ summary: 'Listar evidencias de backup' })
  evidence(@Request() req: { user: User }) {
    return this.backupService.getEvidence(req.user.tenantId);
  }

  @Post('evidence')
  @ApiOperation({ summary: 'Cadastrar evidencia manual de backup' })
  createEvidence(@Request() req: { user: User }, @Body() dto: CreateBackupEvidenceDto) {
    return this.backupService.createEvidence(req.user.tenantId, dto);
  }

  @Get('reports/daily-summary')
  @ApiOperation({ summary: 'Obter resumo operacional diario' })
  dailySummary(@Query('customerName') customerName?: string) {
    return this.backupService.getDailySummary(customerName);
  }

  @Get('reports/monthly-capacity')
  @ApiOperation({ summary: 'Obter relatorio mensal de capacidade' })
  monthlyCapacity(@Query('customerName') customerName?: string) {
    return this.backupService.getMonthlyCapacity(customerName);
  }

  @Get('reports/compliance')
  @ApiOperation({ summary: 'Obter relatorio de conformidade' })
  compliance(@Query('customerName') customerName?: string) {
    return this.backupService.getComplianceReport(customerName);
  }

  private requireScope(scope: BackupQueryScope): BackupQueryScope {
    if (scope.customerName?.trim() || scope.customerId?.trim()) {
      return scope;
    }

    throw new BadRequestException('Informe customerName ou customerId para consultar dados Veeam por cliente.');
  }
}
