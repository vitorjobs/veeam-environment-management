import { useQuery } from '@tanstack/react-query';
import { AlertOctagon, ShieldAlert } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getBackupRisks } from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { SeverityBadge } from '../components/shared/status-badge';

export function BackupRisksPage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;

  const { data, isLoading, error } = useQuery({
    queryKey: ['backup', 'risks', customerName],
    queryFn: () => getBackupRisks(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (isLoading && scope.selectedCustomer) return <LoadingState label="Carregando riscos..." />;
  if (error) return <ErrorState message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;

  const risks = data ?? [];
  const critical = risks.filter((r) => r.severity === 'critical').length;
  const high = risks.filter((r) => r.severity === 'high').length;

  return (
    <div>
      <PageHeader
        title="Riscos operacionais"
        description="Riscos preditivos e corretivos identificados no escopo individual do cliente."
      />
      <CustomerScopeBar customers={scope.customers} selectedCustomer={scope.selectedCustomer} onSelect={scope.selectCustomer} />
      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>

      <section className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total de riscos" value={risks.length} icon={ShieldAlert} tone="amber" />
        <KpiCard label="Críticos" value={critical} icon={AlertOctagon} tone="rose" />
        <KpiCard label="Altos" value={high} icon={ShieldAlert} tone="amber" />
      </section>

      <SectionCard title="Matriz de riscos" className="mt-6">
        <div className="grid gap-4 lg:grid-cols-2">
          {risks.map((risk) => (
            <div
              key={risk.id}
              className="rounded-lg border border-border p-5 transition-shadow hover:shadow-card-hover"
            >
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={risk.severity} />
                <span className="text-sm text-muted-foreground">{risk.customerName}</span>
              </div>
              <h4 className="mt-3 font-semibold">{risk.title}</h4>
              <p className="mt-2 text-sm text-muted-foreground">{risk.mitigation}</p>
            </div>
          ))}
        </div>
      </SectionCard>
      </RequireCustomerScope>
    </div>
  );
}
