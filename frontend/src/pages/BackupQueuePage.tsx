import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Clock, ListTodo, RefreshCw, XCircle } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  getBackupLatestStatus,
  getBackupRecurrentFailures,
  getBackupAlarms,
} from '../lib/api';
import { formatRelative } from '../lib/utils';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { JobStatusBadge } from '../components/shared/status-badge';
import { Badge } from '../components/ui/badge';

export function BackupQueuePage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;

  const statusQuery = useQuery({
    queryKey: ['backup', 'latest-status', customerName],
    queryFn: () => getBackupLatestStatus(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  const failuresQuery = useQuery({
    queryKey: ['backup', 'recurrent-failures', customerName],
    queryFn: () => getBackupRecurrentFailures(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  const alarmsQuery = useQuery({
    queryKey: ['backup', 'alarms', customerName],
    queryFn: () => getBackupAlarms(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (statusQuery.isLoading && scope.selectedCustomer) return <LoadingState label="Carregando fila de jobs..." />;
  if (statusQuery.error) {
    return <ErrorState message={statusQuery.error instanceof Error ? statusQuery.error.message : 'Erro desconhecido.'} />;
  }

  const data = statusQuery.data;

  return (
    <div>
      <PageHeader
        title="Fila de jobs"
        description="Jobs com falha, alerta ou pendência por cliente, vindos da conta/API Veeam individual."
      />
      <CustomerScopeBar
        customers={scope.customers}
        selectedCustomer={scope.selectedCustomer}
        onSelect={scope.selectCustomer}
      />
      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>
        {!data ? null : (
          <>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard label="Sucesso" value={data.totals.success} icon={RefreshCw} tone="emerald" />
        <KpiCard label="Falhas" value={data.totals.failed} icon={XCircle} tone="rose" />
        <KpiCard label="Alertas" value={data.totals.warning} icon={AlertTriangle} tone="amber" />
        <KpiCard label="Em execução" value={data.totals.running} icon={Clock} tone="blue" />
        <KpiCard label="Não executados" value={data.totals.notRun} icon={ListTodo} tone="violet" />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <SectionCard title="Fila de tratamento" description={`Atualizado ${formatRelative(data.generatedAt)}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Job</th>
                  <th className="pb-3 pr-4 font-medium">Cliente</th>
                  <th className="pb-3 pr-4 font-medium">Tipo</th>
                  <th className="pb-3 pr-4 font-medium">Agendamento</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Última execução</th>
                </tr>
              </thead>
              <tbody>
                {data.queue.map((job) => (
                  <tr key={job.id} className="border-b border-border/60 last:border-0">
                    <td className="py-3 pr-4 font-medium">{job.name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{job.customerName}</td>
                    <td className="py-3 pr-4">{job.type}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{job.schedule}</td>
                    <td className="py-3 pr-4">
                      <JobStatusBadge status={job.status} />
                    </td>
                    <td className="py-3 text-muted-foreground">{formatRelative(job.latestRunAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Falhas recorrentes">
            {failuresQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">Carregando...</p>
            ) : (
              <div className="space-y-4">
                {(failuresQuery.data ?? []).map((item) => (
                  <div key={`${item.customerName}-${item.jobName}`} className="rounded-lg border border-border p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{item.jobName}</p>
                      <Badge variant="destructive">{item.occurrences}x</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{item.customerName}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{item.probableCause}</p>
                    <p className="mt-2 text-xs">{item.recommendedAction}</p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Alarmes Veeam ONE">
            {alarmsQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">Carregando...</p>
            ) : (
              <div className="space-y-3">
                {(alarmsQuery.data ?? []).map((alarm) => (
                  <div key={alarm.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{alarm.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {alarm.customerName} · {formatRelative(alarm.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </section>
          </>
        )}
      </RequireCustomerScope>
    </div>
  );
}
