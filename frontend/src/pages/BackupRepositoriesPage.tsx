import { useQuery } from '@tanstack/react-query';
import { Archive, Lock } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getBackupRepositories } from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { Badge } from '../components/ui/badge';

export function BackupRepositoriesPage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;

  const { data, isLoading, error } = useQuery({
    queryKey: ['backup', 'repositories', customerName],
    queryFn: () => getBackupRepositories(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (isLoading && scope.selectedCustomer) return <LoadingState label="Carregando repositórios..." />;
  if (error) return <ErrorState message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;

  const repositories = data ?? [];
  const totalTb = repositories.reduce((sum, r) => sum + r.capacityTb, 0);
  const usedTb = repositories.reduce((sum, r) => sum + r.usedTb, 0);
  const immutable = repositories.filter((r) => r.immutable).length;

  return (
    <div>
      <PageHeader
        title="Repositórios"
        description="Repositórios Veeam da conta/API individual do cliente selecionado."
      />
      <CustomerScopeBar customers={scope.customers} selectedCustomer={scope.selectedCustomer} onSelect={scope.selectCustomer} />
      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>

      <section className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total de repositórios" value={repositories.length} icon={Archive} tone="blue" />
        <KpiCard label="Capacidade total" value={`${totalTb} TB`} detail={`${usedTb} TB em uso`} icon={Archive} tone="violet" />
        <KpiCard label="Com imutabilidade" value={immutable} icon={Lock} tone="emerald" />
      </section>

      <SectionCard title="Inventário" className="mt-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {repositories.map((repo) => (
            <div key={repo.id} className="rounded-lg border border-border p-5 transition-shadow hover:shadow-card-hover">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{repo.name}</p>
                  <p className="text-sm text-muted-foreground">{repo.customerName}</p>
                </div>
                {repo.immutable && <Badge variant="success">Imutável</Badge>}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Escopo: {repo.customerScope}</p>
              <div className="mt-4">
                <div className="flex justify-between text-sm">
                  <span>{repo.usedTb} TB</span>
                  <span className="text-muted-foreground">de {repo.capacityTb} TB</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${repo.usedPercent > 90 ? 'bg-destructive' : 'bg-primary'}`}
                    style={{ width: `${repo.usedPercent}%` }}
                  />
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Esgotamento estimado em {repo.daysToFull} dias
              </p>
            </div>
          ))}
        </div>
      </SectionCard>
      </RequireCustomerScope>
    </div>
  );
}
