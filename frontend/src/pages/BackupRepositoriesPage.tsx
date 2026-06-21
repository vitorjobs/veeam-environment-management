import { useQuery } from '@tanstack/react-query';
import { Archive, Lock } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getBackupRepositories } from '../lib/api';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { Badge } from '../components/ui/badge';

export function BackupRepositoriesPage() {
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['backup', 'repositories'],
    queryFn: () => getBackupRepositories(token ?? ''),
    enabled: Boolean(token),
  });

  if (isLoading) return <LoadingState label="Carregando repositórios..." />;
  if (error) return <ErrorState message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;
  if (!data) return null;

  const totalTb = data.reduce((sum, r) => sum + r.capacityTb, 0);
  const usedTb = data.reduce((sum, r) => sum + r.usedTb, 0);
  const immutable = data.filter((r) => r.immutable).length;

  return (
    <div>
      <PageHeader
        title="Repositórios"
        description="Visão consolidada de repositórios Veeam por cliente — capacidade, imutabilidade e escopo."
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total de repositórios" value={data.length} icon={Archive} tone="blue" />
        <KpiCard label="Capacidade total" value={`${totalTb} TB`} detail={`${usedTb} TB em uso`} icon={Archive} tone="violet" />
        <KpiCard label="Com imutabilidade" value={immutable} icon={Lock} tone="emerald" />
      </section>

      <SectionCard title="Inventário" className="mt-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((repo) => (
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
    </div>
  );
}
