import { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, BarChart3, Clock3, Gauge, ShieldAlert } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  getBackupAlarms,
  getBackupKpiOverview,
  getBackupLatestStatus,
  getBackupRepositories,
  getBackupRisks,
} from '../lib/api';
import { Card } from '../components/ui/card';
import { Badge, CustomerTabs, ErrorCard, LoadingCard, Stat } from './page-ui';
import { useCustomerOverview, useCustomerProfile } from './customer-hooks';
import { JobStatusBadge, SeverityBadge } from '../components/shared/status-badge';

export function CustomerDashboardsPage() {
  const { token } = useAuth();
  const profile = useCustomerProfile();
  const overview = useCustomerOverview();
  const customer = profile.query.data;
  const data = overview.query.data;
  const customerName = customer?.name;

  const kpiQuery = useQuery({
    queryKey: ['backup', 'kpis', customerName],
    queryFn: () => getBackupKpiOverview(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });
  const statusQuery = useQuery({
    queryKey: ['backup', 'latest-status', customerName],
    queryFn: () => getBackupLatestStatus(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });
  const repositoriesQuery = useQuery({
    queryKey: ['backup', 'repositories', customerName],
    queryFn: () => getBackupRepositories(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });
  const risksQuery = useQuery({
    queryKey: ['backup', 'risks', customerName],
    queryFn: () => getBackupRisks(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });
  const alarmsQuery = useQuery({
    queryKey: ['backup', 'alarms', customerName],
    queryFn: () => getBackupAlarms(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  if (profile.query.isLoading || overview.query.isLoading) {
    return <LoadingCard label="Carregando dashboards do cliente..." />;
  }
  if (profile.query.error) {
    return <ErrorCard message={profile.query.error instanceof Error ? profile.query.error.message : 'Erro desconhecido.'} />;
  }
  if (overview.query.error) {
    return <ErrorCard message={overview.query.error instanceof Error ? overview.query.error.message : 'Erro desconhecido.'} />;
  }
  if (!customer || !data) return null;

  const kpis = kpiQuery.data;
  const latestStatus = statusQuery.data;
  const repositories = repositoriesQuery.data ?? [];
  const risks = risksQuery.data ?? [];
  const alarms = alarmsQuery.data ?? [];

  return (
    <main>
      <CustomerTabs customer={customer} />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Stat label="BSR" value={kpis ? `${kpis.bsr.toFixed(1)}%` : '...'} tone={kpis && kpis.bsr < 98 ? 'amber' : 'emerald'} />
        <Stat label="MTTR" value={kpis ? `${(kpis.mttrMinutes / 60).toFixed(1)} h` : '...'} tone="blue" />
        <Stat label="Jobs na fila" value={latestStatus?.queue.length ?? '...'} tone={(latestStatus?.queue.length ?? 0) > 0 ? 'rose' : 'emerald'} />
        <Stat label="Repositórios" value={repositories.length} tone="amber" />
        <Stat label="Riscos" value={risks.length} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <Header icon={<Activity size={18} />} title="Jobs da conta Veeam" />
          <div className="mt-4 space-y-3">
            {(latestStatus?.queue ?? []).map((job) => (
              <div key={job.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border px-3 py-3">
                <div>
                  <p className="text-sm font-medium">{job.name}</p>
                  <p className="text-xs text-muted-foreground">{job.type} · {job.schedule}</p>
                </div>
                <JobStatusBadge status={job.status} />
              </div>
            ))}
            {latestStatus?.queue.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum job pendente no mock deste cliente.</p>
            )}
          </div>
        </Card>
        <Card>
          <Header icon={<Gauge size={18} />} title="Repositórios da conta Veeam" />
          <div className="mt-4 space-y-3">
            {repositories.map((repo) => (
              <div key={repo.id} className="rounded-md border border-border px-3 py-3">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-medium">{repo.name}</span>
                  <span className="text-muted-foreground">{repo.usedPercent}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${repo.usedPercent}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{repo.usedTb}/{repo.capacityTb} TB · {repo.daysToFull} dias</p>
              </div>
            ))}
            {repositories.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum repositório mockado para este cliente.</p>
            )}
          </div>
        </Card>
        <Card>
          <Header icon={<ShieldAlert size={18} />} title="Riscos e alarmes Veeam ONE" />
          <div className="mt-4 space-y-3">
            {risks.map((risk) => (
              <div key={risk.id} className="rounded-md border border-border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={risk.severity} />
                  <span className="text-sm font-medium">{risk.title}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{risk.mitigation}</p>
              </div>
            ))}
            {alarms.map((alarm) => (
              <div key={alarm.id} className="rounded-md border border-border p-3">
                <p className="text-sm font-medium">{alarm.title}</p>
                <p className="text-xs text-muted-foreground">{alarm.source} · {alarm.severity}</p>
              </div>
            ))}
            {risks.length === 0 && alarms.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum risco ou alarme mockado para este cliente.</p>
            )}
          </div>
        </Card>
        <Card>
          <Header icon={<Clock3 size={18} />} title="Horarios de maior volume" />
          <BarList items={data.dashboards.volumeByHour} label={(item) => item.hour} />
        </Card>
        <Card>
          <Header icon={<AlertTriangle size={18} />} title="Tipos de incidente" />
          <BarList items={data.dashboards.incidentTypes} label={(item) => item.type} />
        </Card>
        <Card>
          <Header icon={<Activity size={18} />} title="Problemas recorrentes" />
          <BarList items={data.dashboards.recurrentProblems} label={(item) => item.problem} />
        </Card>
        <Card>
          <Header icon={<Gauge size={18} />} title="Volume medio" />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Stat label="Diario" value={data.dashboards.volumeAverages.daily} />
            <Stat label="Semanal" value={data.dashboards.volumeAverages.weekly} />
            <Stat label="Mensal" value={data.dashboards.volumeAverages.monthly} />
          </div>
        </Card>
        <Card>
          <Header icon={<ShieldAlert size={18} />} title="SLA sensivel" />
          <div className="mt-4 space-y-3">
            {data.dashboards.sensitiveSlaCustomers.map((item) => (
              <div key={item.customerId} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
                <span className="text-sm font-medium">{item.customerName}</span>
                <span className="text-sm text-muted-foreground">{item.sensitiveSlas} regras</span>
                <Badge tone={item.bsr < 98 ? 'amber' : 'emerald'}>BSR {item.bsr.toFixed(1)}%</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <Header icon={<BarChart3 size={18} />} title="Reativa x preventiva" />
          <div className="mt-4 space-y-3">
            {data.dashboards.reactiveVsPreventive.map((item) => (
              <div key={item.customerId}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span className="font-medium">{item.customerName}</span>
                  <span className="text-muted-foreground">{item.reactive} / {item.preventive}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-md bg-muted">
                  <div className="h-full rounded-md bg-primary" style={{ width: `${Math.min(100, item.reactive * 8)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}

function Header({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h3 className="font-semibold">{title}</h3>
    </div>
  );
}

function BarList<T extends { total: number }>({
  items,
  label,
}: {
  items: T[];
  label: (item: T) => string;
}) {
  const max = Math.max(...items.map((item) => item.total), 1);

  return (
    <div className="mt-4 space-y-3">
      {items.map((item) => (
        <div key={label(item)}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="font-medium">{label(item)}</span>
            <span className="text-muted-foreground">{item.total}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-md bg-muted">
            <div className="h-full rounded-md bg-primary" style={{ width: `${Math.max(8, (item.total / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
