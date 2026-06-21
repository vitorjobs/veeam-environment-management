import { useQuery } from '@tanstack/react-query';
import { AlertOctagon, ShieldAlert } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getBackupRisks } from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { SeverityBadge } from '../components/shared/status-badge';

export function BackupRisksPage() {
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['backup', 'risks'],
    queryFn: () => getBackupRisks(token ?? ''),
    enabled: Boolean(token),
  });

  if (isLoading) return <LoadingState label="Carregando riscos..." />;
  if (error) return <ErrorState message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;
  if (!data) return null;

  const critical = data.filter((r) => r.severity === 'critical').length;
  const high = data.filter((r) => r.severity === 'high').length;

  return (
    <div>
      <PageHeader
        title="Riscos operacionais"
        description="Riscos preditivos e corretivos identificados a partir dos dados de backup normalizados."
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total de riscos" value={data.length} icon={ShieldAlert} tone="amber" />
        <KpiCard label="Críticos" value={critical} icon={AlertOctagon} tone="rose" />
        <KpiCard label="Altos" value={high} icon={ShieldAlert} tone="amber" />
      </section>

      <SectionCard title="Matriz de riscos" className="mt-6">
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((risk) => (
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
    </div>
  );
}
