import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  HardDrive,
  ListTodo,
  MonitorCog,
  ShieldAlert,
  Users,
} from 'lucide-react';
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
import {
  getCustomerManagementOverview,
  getBackupKpiOverview,
  getBackupLatestStatus,
  getBackupRepositories,
} from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { Badge } from '../components/ui/badge';
import { criticalityTone, legacyToneToBadge } from './page-ui';

export function OverviewPage() {
  const { token } = useAuth();

  const overviewQuery = useQuery({
    queryKey: ['overview'],
    queryFn: () => getCustomerManagementOverview(token ?? ''),
    enabled: Boolean(token),
  });

  const kpiQuery = useQuery({
    queryKey: ['backup', 'kpis'],
    queryFn: () => getBackupKpiOverview(token ?? ''),
    enabled: Boolean(token),
  });

  const statusQuery = useQuery({
    queryKey: ['backup', 'latest-status'],
    queryFn: () => getBackupLatestStatus(token ?? ''),
    enabled: Boolean(token),
  });

  const repositoriesQuery = useQuery({
    queryKey: ['backup', 'repositories', 'global-summary'],
    queryFn: () => getBackupRepositories(token ?? ''),
    enabled: Boolean(token),
  });

  if (overviewQuery.isLoading) return <LoadingState label="Carregando visão geral..." />;
  if (overviewQuery.error) {
    return <ErrorState message={overviewQuery.error instanceof Error ? overviewQuery.error.message : 'Erro desconhecido.'} />;
  }

  const data = overviewQuery.data;
  const kpis = kpiQuery.data;
  const status = statusQuery.data;
  const repositories = repositoriesQuery.data ?? [];
  if (!data) return null;

  const chartData = data.dashboards.volumeByHour.slice(0, 8);
  const repositoriesByCustomer = data.customers.map((customer) => ({
    customerId: customer.id,
    customerName: customer.name,
    total: repositories.filter((repository) => repository.customerName === customer.name).length,
  }));

  return (
    <div>
      <PageHeader
        title="Visão geral"
        description="Painel operacional da célula de autogestão — clientes, KPIs de backup e fila de tratamento."
        action={
          <Link
            to="/backup/fila"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
          >
            Ver fila de jobs
            <ArrowRight size={16} />
          </Link>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Clientes" value={data.operationMap.totalCustomers} icon={Users} tone="blue" />
        <KpiCard
          label="BSR"
          value={kpis ? `${kpis.bsr}%` : '—'}
          detail="Meta > 98%"
          icon={Activity}
          tone={kpis && kpis.bsr >= 98 ? 'emerald' : 'amber'}
        />
        <KpiCard
          label="Jobs na fila"
          value={status?.queue.length ?? '—'}
          icon={ListTodo}
          tone={(status?.queue.length ?? 0) > 0 ? 'rose' : 'emerald'}
        />
        <KpiCard
          label="Capacity margin"
          value={kpis ? `${kpis.capacityMarginDays}d` : '—'}
          detail="Meta > 90 dias"
          icon={HardDrive}
          tone={kpis && kpis.capacityMarginDays >= 90 ? 'emerald' : 'amber'}
        />
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Monitoramentos" value={data.operationMap.activeMonitorings} icon={MonitorCog} tone="emerald" />
        <KpiCard label="Clientes críticos" value={data.operationMap.criticalCustomers} icon={ShieldAlert} tone="rose" />
        <KpiCard label="SLAs sensíveis" value={data.operationMap.sensitiveSlas} icon={AlertTriangle} tone="amber" />
        <KpiCard label="Repositórios" value={repositories.length} icon={HardDrive} tone="violet" />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard title="Volume operacional por horário">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" fill="url(#volumeGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Gargalos operacionais">
          <div className="space-y-3">
            {data.bottlenecks.map((item) => (
              <div key={item.title} className="rounded-lg border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">{item.title}</p>
                  <Badge variant={item.severity === 'alto' ? 'destructive' : 'warning'}>{item.severity}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Clientes em acompanhamento" className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Cliente</th>
                <th className="pb-3 pr-4 font-medium">Criticidade</th>
                <th className="pb-3 pr-4 font-medium">Monitoramentos</th>
                <th className="pb-3 pr-4 font-medium">SLAs</th>
                <th className="pb-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {data.customers.map((customer) => (
                <tr key={customer.id} className="border-b border-border/60 last:border-0">
                  <td className="py-3 pr-4">
                    <Link to={`/clientes/${customer.id}`} className="font-medium text-primary hover:underline">
                      {customer.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{customer.segment ?? 'Sem segmento'}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={legacyToneToBadge(criticalityTone(customer.criticality))}>
                      {customer.criticalityLabel}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4">{customer.monitorings.length}</td>
                  <td className="py-3 pr-4">{customer.slas.length}</td>
                  <td className="py-3">
                    <Link className="text-sm font-medium text-primary hover:underline" to={`/clientes/${customer.id}/dashboards`}>
                      Dashboards
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Repositórios por cliente" className="mt-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {repositoriesByCustomer.map((item) => (
            <Link
              key={item.customerId}
              to={`/clientes/${item.customerId}/dashboards`}
              className="rounded-lg border border-border p-4 transition hover:bg-accent"
            >
              <p className="text-sm font-medium">{item.customerName}</p>
              <p className="mt-2 text-2xl font-bold">{item.total}</p>
              <p className="text-xs text-muted-foreground">repositórios monitorados</p>
            </Link>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Riscos contratuais" className="mt-6">
        <div className="grid gap-4 lg:grid-cols-2">
          {data.contractRisks.map((risk) => (
            <div key={`${risk.customerId}-${risk.contractName}`} className="rounded-lg border border-border p-4">
              <p className="font-medium">{risk.customerName}</p>
              <p className="mt-1 text-sm text-muted-foreground">{risk.contractName}</p>
              <p className="mt-3 text-sm">{risk.attention}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
