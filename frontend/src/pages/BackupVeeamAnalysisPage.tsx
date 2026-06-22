import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Gauge,
  ListChecks,
  Server,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Badge, BadgeVariant } from '../components/ui/badge';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { ErrorState, KpiCard, LoadingState, PageHeader, SectionCard } from '../components/shared/dashboard-ui';
import { SeverityBadge } from '../components/shared/status-badge';
import { getBackupAdvancedAnalysis } from '../lib/api';
import { useAuth } from '../lib/auth';

function statusVariant(status: string): BadgeVariant {
  if (['healthy', 'ready', 'idle', 'success', 'normal', 'compliant'].includes(status)) return 'success';
  if (['attention', 'warning', 'at_risk', 'degraded'].includes(status)) return 'warning';
  if (['failed', 'critical', 'violated', 'anomaly'].includes(status)) return 'destructive';
  return 'secondary';
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    healthy: 'Saudável',
    ready: 'Pronto',
    idle: 'Ocioso',
    success: 'Sucesso',
    normal: 'Normal',
    compliant: 'Conforme',
    attention: 'Atenção',
    warning: 'Alerta',
    at_risk: 'Em risco',
    degraded: 'Degradado',
    failed: 'Falha',
    violated: 'Violado',
    anomaly: 'Anomalia',
    not_run: 'Não executado',
  };
  return labels[status] ?? status;
}

function StatusBadge({ status }: { status: string }) {
  return <Badge variant={statusVariant(status)}>{statusLabel(status)}</Badge>;
}

function sourceLabel(source: string) {
  if (source.includes('one')) return 'Veeam ONE';
  if (source.includes('vbr')) return 'VBR';
  return 'Analytics';
}

export function BackupVeeamAnalysisPage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;
  const customerId = scope.selectedCustomer?.id;

  const { data, isLoading, error } = useQuery({
    queryKey: ['backup', 'advanced-analysis', customerId, customerName],
    queryFn: () => getBackupAdvancedAnalysis(token ?? '', customerName, customerId),
    enabled: Boolean(token && customerName && customerId),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (isLoading && scope.selectedCustomer) return <LoadingState label="Carregando análise Veeam..." />;
  if (error) return <ErrorState message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;

  const analysis = data;
  const warningServices = analysis?.services.filter((service) => service.status !== 'healthy').length ?? 0;
  const failedSessions = analysis?.sessions.filter((session) => session.status === 'failed').length ?? 0;
  const transferredGb = analysis?.sessions.reduce((sum, session) => sum + session.transferredGb, 0) ?? 0;
  const recoverabilityScore = analysis?.recoverability.recoverabilityScore ?? 0;

  return (
    <div>
      <PageHeader
        title="Análise Veeam"
        description="Diagnóstico técnico por cliente com infraestrutura, performance, delta, recuperabilidade e insights."
      />

      <CustomerScopeBar
        customers={scope.customers}
        selectedCustomer={scope.selectedCustomer}
        onSelect={scope.selectCustomer}
      />

      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>
        {!analysis ? null : (
          <div className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                label="Proxies"
                value={analysis.proxies.length}
                detail={`${warningServices} serviço(s) em atenção`}
                icon={Cpu}
                tone={warningServices > 0 ? 'amber' : 'emerald'}
              />
              <KpiCard
                label="Sessões"
                value={analysis.sessions.length}
                detail={`${failedSessions} sessão(ões) com falha`}
                icon={Activity}
                tone={failedSessions > 0 ? 'rose' : 'emerald'}
              />
              <KpiCard
                label="Transferido"
                value={`${transferredGb} GB`}
                detail="Somatório das sessões mockadas"
                icon={Gauge}
                tone="blue"
              />
              <KpiCard
                label="Recuperabilidade"
                value={`${recoverabilityScore}%`}
                detail={`${analysis.recoverabilityGaps.length} gap(s) aberto(s)`}
                icon={ShieldCheck}
                tone={recoverabilityScore >= 90 ? 'emerald' : 'amber'}
              />
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <SectionCard
                title="Infraestrutura VBR/ONE"
                description="Proxies, mount servers e serviços coletados por conta/API."
                icon={<Server size={18} className="text-primary" />}
              >
                <div className="space-y-4">
                  <div className="grid gap-3 lg:grid-cols-2">
                    {analysis.proxies.map((proxy) => (
                      <div key={proxy.id} className="rounded-lg border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold">{proxy.name}</h4>
                          <StatusBadge status={proxy.status} />
                        </div>
                        <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                          <span>{sourceLabel(proxy.source)}</span>
                          <span>Modo {proxy.transportMode}</span>
                          <span>{proxy.activeTasks}/{proxy.maxTasks} tarefas</span>
                          <span>Gargalo {proxy.bottleneck}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 lg:grid-cols-2">
                    {analysis.mountServers.map((server) => (
                      <div key={server.id} className="rounded-lg border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold">{server.name}</h4>
                          <StatusBadge status={server.status} />
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">{server.repositoryName}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 lg:grid-cols-2">
                    {analysis.services.map((service) => (
                      <div key={service.id} className="rounded-lg border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold">{service.name}</h4>
                          <StatusBadge status={service.status} />
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">{service.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Estados dos jobs"
                description="Configuração operacional resumida por job."
                icon={<ListChecks size={18} className="text-primary" />}
              >
                <div className="space-y-3">
                  {analysis.jobStates.map((job) => (
                    <div key={job.jobId} className="rounded-lg border border-border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold">{job.name}</h4>
                        <StatusBadge status={job.state} />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Última execução: {new Date(job.latestRunAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <SectionCard
                title="Gargalos e sessões"
                description="Sinais técnicos de performance e logs de execução."
                icon={<AlertTriangle size={18} className="text-primary" />}
              >
                <div className="space-y-3">
                  {analysis.bottlenecks.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sem gargalos relevantes para o cliente selecionado.</p>
                  ) : (
                    analysis.bottlenecks.map((item) => (
                      <div key={item.id} className="rounded-lg border border-border p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <SeverityBadge severity={item.severity} />
                          <span className="text-sm font-medium">{item.jobName}</span>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
                        <p className="mt-2 text-sm">{item.recommendation}</p>
                      </div>
                    ))
                  )}
                </div>
              </SectionCard>

              <SectionCard
                title="Delta e crescimento"
                description="Comparação entre incremental/full e estado mais recente."
                icon={<TrendingUp size={18} className="text-primary" />}
              >
                <div className="space-y-3">
                  {analysis.deltaAnomalies.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sem anomalias de delta para o cliente selecionado.</p>
                  ) : (
                    analysis.deltaAnomalies.map((delta) => (
                      <div key={`${delta.jobId}-${delta.baseline}`} className="rounded-lg border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold">{delta.jobName}</h4>
                          <Badge variant={delta.severity === 'high' ? 'destructive' : 'warning'}>
                            {delta.deltaPercent}% delta
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">{delta.recommendation}</p>
                      </div>
                    ))
                  )}
                </div>
              </SectionCard>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <SectionCard
                title="Recuperabilidade"
                description="Restore points, SureBackup e evidências técnicas."
                icon={<ShieldCheck size={18} className="text-primary" />}
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-border p-4">
                    <p className="text-sm text-muted-foreground">Restore points</p>
                    <p className="mt-2 text-2xl font-bold">{analysis.recoverability.validRestorePoints}/{analysis.recoverability.restorePoints}</p>
                  </div>
                  <div className="rounded-lg border border-border p-4">
                    <p className="text-sm text-muted-foreground">Restore tests</p>
                    <p className="mt-2 text-2xl font-bold">{analysis.recoverability.validRestoreTests}/{analysis.recoverability.restoreTests}</p>
                  </div>
                  <div className="rounded-lg border border-border p-4">
                    <p className="text-sm text-muted-foreground">Restores manuais</p>
                    <p className="mt-2 text-2xl font-bold">{analysis.recoverability.manualRestores}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {analysis.recoverabilityGaps.map((gap) => (
                    <div key={gap.id} className="rounded-lg border border-border p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={gap.severity} />
                        <span className="text-sm font-medium">{gap.title}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{gap.evidence}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard
                title="Insights e candidatos a ação"
                description="Sugestões com fonte, evidência e impacto."
                icon={<ListChecks size={18} className="text-primary" />}
              >
                <div className="space-y-3">
                  {analysis.insights.slice(0, 4).map((insight) => (
                    <div key={insight.id} className="rounded-lg border border-border p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={insight.severity} />
                        <Badge variant="outline">{sourceLabel(insight.source)}</Badge>
                      </div>
                      <h4 className="mt-2 font-semibold">{insight.title}</h4>
                      <p className="mt-2 text-sm text-muted-foreground">{insight.impact}</p>
                      <p className="mt-2 text-sm">{insight.recommendation}</p>
                    </div>
                  ))}

                  {analysis.actionCandidates.length > 0 && (
                    <div className="rounded-lg border border-border bg-muted/30 p-4">
                      <p className="text-sm font-semibold">Candidatos a plano de ação</p>
                      <div className="mt-3 space-y-2">
                        {analysis.actionCandidates.map((action) => (
                          <div key={action.id} className="flex items-center justify-between gap-3 text-sm">
                            <span>{action.title}</span>
                            <Badge variant={action.priority === 'P1' ? 'destructive' : 'warning'}>
                              {action.priority}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </SectionCard>
            </section>
          </div>
        )}
      </RequireCustomerScope>
    </div>
  );
}
