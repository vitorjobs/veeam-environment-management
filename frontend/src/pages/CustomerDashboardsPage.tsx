import { ReactNode } from 'react';
import { Activity, AlertTriangle, BarChart3, Clock3, Gauge, ShieldAlert } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Badge, CustomerTabs, ErrorCard, LoadingCard, Stat } from './page-ui';
import { useCustomerOverview, useCustomerProfile } from './customer-hooks';

export function CustomerDashboardsPage() {
  const profile = useCustomerProfile();
  const overview = useCustomerOverview();
  const customer = profile.query.data;
  const data = overview.query.data;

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

  return (
    <main>
      <CustomerTabs customer={customer} />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Stat label="BSR" value={`${customer.metrics.bsr.toFixed(1)}%`} tone={customer.metrics.bsr < 98 ? 'amber' : 'emerald'} />
        <Stat label="MTTR" value={customer.metrics.mttrLabel} tone="blue" />
        <Stat label="Incidentes criticos" value={customer.metrics.criticalIncidents} tone="rose" />
        <Stat label="Problemas recorrentes" value={customer.metrics.recurrentProblems} tone="amber" />
        <Stat label="Operacao" value={customer.metrics.operationBias.replace('Mais ', '')} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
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
