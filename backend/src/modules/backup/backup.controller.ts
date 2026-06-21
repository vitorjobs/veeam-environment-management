import { Body, Controller, Get, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { BackupService } from './backup.service';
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

  @Get('jobs')
  @ApiOperation({ summary: 'Listar jobs de backup' })
  jobs(@Query('customerName') customerName?: string) {
    return this.backupService.getJobs(customerName);
  }

  @Get('repositories')
  @ApiOperation({ summary: 'Listar repositorios de backup' })
  repositories(@Query('customerName') customerName?: string) {
    return this.backupService.getRepositories(customerName);
  }

  @Get('job-runs')
  @ApiOperation({ summary: 'Listar execucoes de jobs' })
  jobRuns(@Query('customerName') customerName?: string) {
    return this.backupService.getJobRuns(customerName);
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

  @Get('alarms')
  @ApiOperation({ summary: 'Listar alarmes Veeam ONE' })
  alarms(@Query('customerName') customerName?: string) {
    return this.backupService.getAlarms(customerName);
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
}
