import { useQuery } from '@tanstack/react-query';
import { Calendar, FileText, HardDrive, ListTodo } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getBackupDailySummary, getBackupMonthlyCapacity } from '../lib/api';
import { PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { JobStatusBadge, SeverityBadge } from '../components/shared/status-badge';

export function BackupReportsPage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;

  const dailyQuery = useQuery({
    queryKey: ['backup', 'daily-summary', customerName],
    queryFn: () => getBackupDailySummary(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  const monthlyQuery = useQuery({
    queryKey: ['backup', 'monthly-capacity', customerName],
    queryFn: () => getBackupMonthlyCapacity(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (scope.selectedCustomer && (dailyQuery.isLoading || monthlyQuery.isLoading)) {
    return <LoadingState label="Carregando relatórios..." />;
  }
  if (dailyQuery.error) {
    return <ErrorState message={dailyQuery.error instanceof Error ? dailyQuery.error.message : 'Erro desconhecido.'} />;
  }

  const daily = dailyQuery.data;
  const monthly = monthlyQuery.data;

  return (
    <div>
      <PageHeader
        title="Relatórios"
        description="Resumo operacional diário e relatório mensal de capacidade do cliente selecionado."
      />
      <CustomerScopeBar customers={scope.customers} selectedCustomer={scope.selectedCustomer} onSelect={scope.selectCustomer} />
      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>

      <section className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Resumo diário"
          description={daily ? `Referência: ${daily.date}` : undefined}
          icon={<Calendar size={18} />}
        >
          {daily && (
            <>
              <p className="mb-4 text-sm text-muted-foreground">{daily.summary}</p>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <ListTodo size={16} />
                Fila do dia ({daily.queue.length})
              </h4>
              <div className="space-y-2">
                {daily.queue.map((job) => (
                  <div key={job.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                    <div>
                      <p className="text-sm font-medium">{job.name}</p>
                      <p className="text-xs text-muted-foreground">{job.customerName}</p>
                    </div>
                    <JobStatusBadge status={job.status} />
                  </div>
                ))}
              </div>
              <h4 className="mb-3 mt-6 text-sm font-semibold">Riscos do dia</h4>
              <div className="space-y-2">
                {daily.risks.map((risk) => (
                  <div key={risk.id} className="rounded-lg border border-border px-3 py-2">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={risk.severity} />
                      <span className="text-sm font-medium">{risk.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard
          title="Capacity mensal"
          description={monthly ? `Período: ${monthly.period}` : undefined}
          icon={<HardDrive size={18} />}
        >
          {monthly && (
            <>
              <div className="mb-4 rounded-lg border border-warning/30 bg-warning/5 p-4">
                <p className="text-sm">{monthly.attention}</p>
              </div>
              <div className="space-y-3">
                {monthly.repositories.map((repo) => (
                  <div key={repo.id} className="rounded-lg border border-border p-4">
                    <div className="flex justify-between gap-2">
                      <p className="text-sm font-medium">{repo.name}</p>
                      <span className="text-sm text-muted-foreground">{repo.usedPercent}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{repo.customerName}</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${repo.usedPercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>
      </section>

      <SectionCard title="Exportação" description="Relatórios PDF e envio automatizado em fase posterior" className="mt-6" icon={<FileText size={18} />}>
        <p className="text-sm text-muted-foreground">
          Os relatórios operacionais são gerados a partir dos dados normalizados da API de backup.
          A exportação em PDF e envio por e-mail será disponibilizada na próxima fase do MVP.
        </p>
      </SectionCard>
      </RequireCustomerScope>
    </div>
  );
}
