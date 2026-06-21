import { useQuery } from '@tanstack/react-query';
import { Database, HardDrive, Lock, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../lib/auth';
import { getBackupRepositories, getBackupCapacityForecast } from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { Badge } from '../components/ui/badge';

export function BackupCapacityPage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;

  const reposQuery = useQuery({
    queryKey: ['backup', 'repositories', customerName],
    queryFn: () => getBackupRepositories(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  const forecastQuery = useQuery({
    queryKey: ['backup', 'capacity-forecast', customerName],
    queryFn: () => getBackupCapacityForecast(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (reposQuery.isLoading && scope.selectedCustomer) return <LoadingState label="Carregando capacidade..." />;
  if (reposQuery.error) {
    return <ErrorState message={reposQuery.error instanceof Error ? reposQuery.error.message : 'Erro desconhecido.'} />;
  }

  const repos = reposQuery.data ?? [];
  const atRisk = repos.filter((r) => r.daysToFull < 90).length;
  const avgUsed = repos.length
    ? Math.round(repos.reduce((sum, r) => sum + r.usedPercent, 0) / repos.length)
    : 0;
  const immutableCount = repos.filter((r) => r.immutable).length;

  const chartData = repos.map((r) => ({
    name: r.name.split('-').slice(-1)[0] ?? r.name,
    uso: r.usedPercent,
    dias: r.daysToFull,
  }));

  return (
    <div>
      <PageHeader
        title="Capacidade"
        description="Repositórios Veeam, consumo e previsão de esgotamento no escopo individual do cliente."
      />
      <CustomerScopeBar
        customers={scope.customers}
        selectedCustomer={scope.selectedCustomer}
        onSelect={scope.selectCustomer}
      />
      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Repositórios" value={repos.length} icon={Database} tone="blue" />
        <KpiCard label="Uso médio" value={`${avgUsed}%`} icon={HardDrive} tone={avgUsed > 85 ? 'amber' : 'emerald'} />
        <KpiCard label="Em risco (< 90d)" value={atRisk} icon={TrendingUp} tone={atRisk > 0 ? 'rose' : 'emerald'} />
        <KpiCard label="Imutáveis" value={immutableCount} icon={Lock} tone="violet" />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <SectionCard title="Uso por repositório">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value}%`, 'Uso']}
                />
                <Area type="monotone" dataKey="uso" stroke="hsl(var(--primary))" fill="url(#usageGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Previsão de esgotamento">
          <div className="space-y-3">
            {(forecastQuery.data ?? []).map((item) => (
              <div key={item.repositoryId} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.customerName}</p>
                  </div>
                  <Badge variant={item.forecastStatus === 'at_risk' ? 'destructive' : 'success'}>
                    {item.daysToFull} dias
                  </Badge>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${item.forecastStatus === 'at_risk' ? 'bg-destructive' : 'bg-success'}`}
                    style={{ width: `${Math.min(100, (90 / Math.max(item.daysToFull, 1)) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Projeção de esgotamento: {new Date(item.projectedFullDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Detalhe dos repositórios" className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Repositório</th>
                <th className="pb-3 pr-4 font-medium">Cliente</th>
                <th className="pb-3 pr-4 font-medium">Capacidade</th>
                <th className="pb-3 pr-4 font-medium">Uso</th>
                <th className="pb-3 pr-4 font-medium">Dias p/ esgotar</th>
                <th className="pb-3 font-medium">Imutável</th>
              </tr>
            </thead>
            <tbody>
              {repos.map((repo) => (
                <tr key={repo.id} className="border-b border-border/60 last:border-0">
                  <td className="py-3 pr-4 font-medium">{repo.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{repo.customerName}</td>
                  <td className="py-3 pr-4">{repo.usedTb} / {repo.capacityTb} TB</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${repo.usedPercent > 90 ? 'bg-destructive' : repo.usedPercent > 75 ? 'bg-warning' : 'bg-primary'}`}
                          style={{ width: `${repo.usedPercent}%` }}
                        />
                      </div>
                      <span>{repo.usedPercent}%</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={repo.daysToFull < 90 ? 'destructive' : 'success'}>{repo.daysToFull}d</Badge>
                  </td>
                  <td className="py-3">{repo.immutable ? 'Sim' : 'Não'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
      </RequireCustomerScope>
    </div>
  );
}
