import { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, BarChart3, FileText, MonitorCog, ShieldCheck, UserRound } from 'lucide-react';
import { Card } from '../components/ui/card';
import { CustomerSummary } from '../lib/api';

export type Tone = 'blue' | 'emerald' | 'rose' | 'amber' | 'slate';

export const toneClasses: Record<Tone, string> = {
  blue: 'border border-blue-200 bg-blue-50 text-blue-700',
  emerald: 'border border-emerald-200 bg-emerald-50 text-emerald-700',
  rose: 'border border-rose-200 bg-rose-50 text-rose-700',
  amber: 'border border-amber-200 bg-amber-50 text-amber-700',
  slate: 'border border-slate-200 bg-slate-50 text-slate-700',
};

export function Badge({ children, tone }: { children: ReactNode; tone: Tone }) {
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${toneClasses[tone]}`}>
      {children}
    </span>
  );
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

export function Stat({
  label,
  value,
  tone = 'slate',
}: {
  label: string;
  value: string | number;
  tone?: Tone;
}) {
  return (
    <Card className="p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${toneClasses[tone].split(' ').at(-1)}`}>{value}</p>
    </Card>
  );
}

export function LoadingCard({ label = 'Carregando...' }: { label?: string }) {
  return (
    <Card>
      <p className="text-sm text-muted-foreground">{label}</p>
    </Card>
  );
}

export function ErrorCard({ message }: { message: string }) {
  return (
    <Card>
      <p className="text-sm font-medium text-rose-700">Falha ao carregar.</p>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </Card>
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
        <h2 className="text-xl font-semibold">{customer.name}</h2>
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
        `inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${
          isActive
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card hover:bg-muted'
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

export function statusTone(status: string): Tone {
  if (status === 'success' || status === 'connected') return 'emerald';
  if (status === 'failed') return 'rose';
  if (status === 'mock' || status === 'warning') return 'amber';
  return 'slate';
}

export function numberOrNull(value: string) {
  return value.trim() === '' ? null : Number(value);
}
