import { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, BarChart3, FileText, MonitorCog, ShieldCheck, UserRound } from 'lucide-react';
import { Badge as UiBadge, BadgeVariant } from '../components/ui/badge';
import { KpiCard } from '../components/shared/dashboard-ui';
import { CustomerSummary } from '../lib/api';

export type Tone = 'blue' | 'emerald' | 'rose' | 'amber' | 'slate';

export function legacyToneToBadge(tone: Tone): BadgeVariant {
  if (tone === 'emerald') return 'success';
  if (tone === 'rose') return 'destructive';
  if (tone === 'amber') return 'warning';
  return 'secondary';
}

export function PageTitle({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingCard({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function ErrorCard({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
      <p className="text-sm font-medium text-destructive">Falha ao carregar.</p>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function CustomerTabs({ customer }: { customer: CustomerSummary }) {
  const base = `/clientes/${customer.id}`;
  return (
    <div className="mb-5 space-y-4">
      <Link to="/clientes" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} />
        Clientes
      </Link>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{customer.name}</h2>
        <p className="text-sm text-muted-foreground">
          {customer.segment ?? 'Sem segmento'} · {customer.serviceWindow} · {customer.criticalityLabel}
        </p>
      </div>
      <nav className="flex flex-wrap gap-2">
        <CustomerTab to={base} icon={<UserRound size={15} />} label="Perfil" end />
        <CustomerTab to={`${base}/contratos`} icon={<FileText size={15} />} label="Contratos" />
        <CustomerTab to={`${base}/slas-ativos`} icon={<ShieldCheck size={15} />} label="SLAs e ativos" />
        <CustomerTab to={`${base}/monitoramento`} icon={<MonitorCog size={15} />} label="Monitoramento" />
        <CustomerTab to={`${base}/dashboards`} icon={<BarChart3 size={15} />} label="Dashboards" />
      </nav>
    </div>
  );
}

function CustomerTab({
  to,
  icon,
  label,
  end,
}: {
  to: string;
  icon: ReactNode;
  label: string;
  end?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${
          isActive
            ? 'border-primary bg-primary text-primary-foreground shadow-sm'
            : 'border-border bg-card hover:bg-accent'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}

export function criticalityTone(criticality: string): Tone {
  if (criticality === 'critical') return 'rose';
  if (criticality === 'high') return 'amber';
  if (criticality === 'medium') return 'blue';
  return 'slate';
}

export function statusTone(criticality: string): Tone {
  if (criticality === 'success' || criticality === 'connected') return 'emerald';
  if (criticality === 'failed') return 'rose';
  if (criticality === 'mock' || criticality === 'warning') return 'amber';
  return 'slate';
}

export function numberOrNull(value: string) {
  return value.trim() === '' ? null : Number(value);
}

export function Badge({ children, tone }: { children: ReactNode; tone: Tone }) {
  return <UiBadge variant={legacyToneToBadge(tone)}>{children}</UiBadge>;
}

export { KpiCard as Stat };
