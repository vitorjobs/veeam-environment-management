import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, MonitorCog, ShieldAlert, Users } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getCustomerManagementOverview } from '../lib/api';
import { Card } from '../components/ui/card';
import { Badge, ErrorCard, LoadingCard, PageTitle, Stat, criticalityTone } from './page-ui';

export function OverviewPage() {
  const { token } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['overview'],
    queryFn: () => getCustomerManagementOverview(token ?? ''),
    enabled: Boolean(token),
  });

  if (isLoading) return <LoadingCard label="Carregando visao geral..." />;
  if (error) return <ErrorCard message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;
  if (!data) return null;

  return (
    <main>
      <PageTitle
        title="Visao geral"
        detail="Resumo consolidado. Analises detalhadas ficam no perfil individual de cada cliente."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Stat label="Clientes" value={data.operationMap.totalCustomers} tone="blue" />
        <Stat label="Monitoramentos" value={data.operationMap.activeMonitorings} tone="emerald" />
        <Stat label="Criticos" value={data.operationMap.criticalCustomers} tone="rose" />
        <Stat label="SLAs sensiveis" value={data.operationMap.sensitiveSlas} tone="amber" />
        <Stat label="Cobertura SLA" value={`${data.operationMap.slaCoveragePercent}%`} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Users size={18} />
            <h3 className="font-semibold">Clientes em acompanhamento</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2">Cliente</th>
                  <th className="py-2">Criticidade</th>
                  <th className="py-2">Monitoramentos</th>
                  <th className="py-2">SLAs</th>
                  <th className="py-2">Dashboards</th>
                </tr>
              </thead>
              <tbody>
                {data.customers.map((customer) => (
                  <tr key={customer.id} className="border-t border-border">
                    <td className="py-3">
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.segment ?? 'Sem segmento'}</p>
                    </td>
                    <td className="py-3">
                      <Badge tone={criticalityTone(customer.criticality)}>
                        {customer.criticalityLabel}
                      </Badge>
                    </td>
                    <td className="py-3">{customer.monitorings.length}</td>
                    <td className="py-3">{customer.slas.length}</td>
                    <td className="py-3">
                      <Link className="font-medium text-primary" to={`/clientes/${customer.id}/dashboards`}>
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <ShieldAlert size={18} />
              <h3 className="font-semibold">Gargalos</h3>
            </div>
            <div className="space-y-3">
              {data.bottlenecks.map((item) => (
                <div key={item.title} className="border-b border-border pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{item.title}</p>
                    <Badge tone={item.severity === 'alto' ? 'rose' : 'amber'}>{item.severity}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2">
              <MonitorCog size={18} />
              <h3 className="font-semibold">Fontes Veeam</h3>
            </div>
            <div className="space-y-2 text-sm">
              <InfoRow label="VBR" value="Configuracao e execucao tecnica" />
              <InfoRow label="Veeam ONE" value="Alarmes, saude consolidada e best practices" />
              <InfoRow label="Modo atual" value="Mock por cliente ate credenciais reais" />
            </div>
          </Card>
        </div>
      </section>

      <section className="mt-6">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle size={18} />
            <h3 className="font-semibold">Riscos contratuais</h3>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {data.contractRisks.map((risk) => (
              <div key={`${risk.customerId}-${risk.contractName}`} className="rounded-md border border-border p-4">
                <p className="font-medium">{risk.customerName}</p>
                <p className="mt-1 text-sm text-muted-foreground">{risk.contractName}</p>
                <p className="mt-3 text-sm">{risk.attention}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-2">
      <span className="font-medium">{label}</span>
      <span className="text-right text-muted-foreground">{value}</span>
    </div>
  );
}
