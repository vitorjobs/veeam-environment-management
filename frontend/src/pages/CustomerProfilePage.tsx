import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, FileText, MonitorCog, ShieldCheck } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { updateCustomer } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { CustomerTabs, ErrorCard, LoadingCard, Stat } from './page-ui';
import { useCustomerProfile } from './customer-hooks';

export function CustomerProfilePage() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const { customerId, query } = useCustomerProfile();
  const customer = query.data;

  const toggleMutation = useMutation({
    mutationFn: (payload: { monthlyReports?: boolean; periodicMeetings?: boolean }) => {
      if (!token) throw new Error('Sessao expirada.');
      return updateCustomer(token, customerId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
    },
  });

  if (query.isLoading) return <LoadingCard label="Carregando perfil do cliente..." />;
  if (query.error) return <ErrorCard message={query.error instanceof Error ? query.error.message : 'Erro desconhecido.'} />;
  if (!customer) return null;

  return (
    <main>
      <CustomerTabs customer={customer} />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Contratos" value={customer.contracts.length} tone="blue" />
        <Stat label="SLAs" value={customer.slas.length} tone="emerald" />
        <Stat label="Ativos criticos" value={customer.criticalAssets.length} tone="amber" />
        <Stat label="Monitoramentos" value={customer.monitorings.length} tone="slate" />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <h3 className="mb-4 font-semibold">Dados de gestao</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Info label="Criticidade" value={customer.criticalityLabel} />
            <Info label="Atendimento" value={customer.serviceWindow} />
            <Info label="SLA medido por" value={customer.slaMeasurementMethod ?? 'Nao definido'} />
            <Info label="Validador SLA" value={customer.slaValidator ?? 'Nao definido'} />
            <Info label="Catalogo de servicos" value={customer.hasServiceCatalog ? 'Sim' : 'Nao'} />
            <Info label="Matriz de prioridade" value={customer.hasPriorityMatrix ? 'Sim' : 'Nao'} />
            <Info label="Severidade oficial" value={customer.hasOfficialSeverity ? 'Sim' : 'Nao'} />
            <Info label="Atendimento diferenciado" value={customer.differentiatedService ? 'Sim' : 'Nao'} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="button"
              variant={customer.monthlyReports ? 'primary' : 'ghost'}
              onClick={() => toggleMutation.mutate({ monthlyReports: !customer.monthlyReports })}
            >
              Relatorio mensal
            </Button>
            <Button
              type="button"
              variant={customer.periodicMeetings ? 'primary' : 'ghost'}
              onClick={() => toggleMutation.mutate({ periodicMeetings: !customer.periodicMeetings })}
            >
              Reuniao periodica
            </Button>
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Acessos rapidos</h3>
          <div className="grid gap-3">
            <QuickLink to="contratos" icon={<FileText size={18} />} label="Contratos e penalidades" />
            <QuickLink to="slas-ativos" icon={<ShieldCheck size={18} />} label="SLAs, RPO/RTO e ativos" />
            <QuickLink to="monitoramento" icon={<MonitorCog size={18} />} label="Novo monitoramento Veeam" />
            <QuickLink to="dashboards" icon={<BarChart3 size={18} />} label="Dashboards do cliente" />
          </div>
        </Card>
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-background px-3 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function QuickLink({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-md border border-border px-3 py-3 text-sm font-medium hover:bg-muted">
      {icon}
      {label}
    </Link>
  );
}
