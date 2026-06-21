import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Clock,
  HardDrive,
  RotateCcw,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../lib/auth';
import { getBackupKpiOverview } from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';

export function BackupKpisPage() {
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['backup', 'kpis'],
    queryFn: () => getBackupKpiOverview(token ?? ''),
    enabled: Boolean(token),
  });

  if (isLoading) return <LoadingState label="Carregando KPIs..." />;
  if (error) return <ErrorState message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;
  if (!data) return null;

  const chartData = [
    { name: 'BSR', value: data.bsr, meta: 98 },
    { name: 'RPO', value: data.rpoCompliance, meta: 100 },
    { name: 'RTO', value: data.rtoCompliance, meta: 100 },
    { name: 'RSR', value: data.restoreSuccessRate, meta: 100 },
    { name: '3-2-1-1-0', value: data.compliance32110, meta: 100 },
  ];

  const mttrHours = (data.mttrMinutes / 60).toFixed(1);

  return (
    <div>
      <PageHeader
        title="KPIs de backup"
        description="Indicadores consolidados de autogestão — metas operacionais BSR > 98%, MTTR < 4h, capacity > 90 dias."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="BSR"
          value={`${data.bsr}%`}
          detail="Meta: > 98%"
          icon={Activity}
          tone={data.bsr >= 98 ? 'emerald' : 'amber'}
          trend={{ label: data.bsr >= 98 ? 'Dentro da meta' : 'Abaixo da meta', positive: data.bsr >= 98 }}
        />
        <KpiCard
          label="RPO Compliance"
          value={`${data.rpoCompliance}%`}
          icon={Target}
          tone={data.rpoCompliance >= 95 ? 'emerald' : 'amber'}
        />
        <KpiCard
          label="RTO Compliance"
          value={`${data.rtoCompliance}%`}
          icon={RotateCcw}
          tone={data.rtoCompliance >= 95 ? 'emerald' : 'blue'}
        />
        <KpiCard
          label="RSR"
          value={`${data.restoreSuccessRate}%`}
          detail="Meta: 100%"
          icon={ShieldCheck}
          tone={data.restoreSuccessRate >= 100 ? 'emerald' : 'rose'}
        />
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-2">
        <KpiCard
          label="MTTR"
          value={`${mttrHours} h`}
          detail="Meta: < 4 h"
          icon={Clock}
          tone={data.mttrMinutes <= 240 ? 'emerald' : 'rose'}
        />
        <KpiCard
          label="Capacity Margin"
          value={`${data.capacityMarginDays} dias`}
          detail="Meta: > 90 dias"
          icon={HardDrive}
          tone={data.capacityMarginDays >= 90 ? 'emerald' : 'amber'}
        />
      </section>

      <SectionCard title="Aderência às metas" description="Comparativo percentual vs meta operacional" className="mt-6">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value}%`, 'Valor']}
              />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Fonte: {data.source} · Gerado em {new Date(data.generatedAt).toLocaleString('pt-BR')}</p>
      </SectionCard>
    </div>
  );
}
