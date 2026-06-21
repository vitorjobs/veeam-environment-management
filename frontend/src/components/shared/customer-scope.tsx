import { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { CustomerSummary, getCustomers } from '../../lib/api';
import { SectionCard } from './dashboard-ui';

export function useCustomerScope() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const customerId = searchParams.get('cliente') ?? '';
  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: () => getCustomers(token ?? ''),
    enabled: Boolean(token),
  });
  const selectedCustomer =
    customersQuery.data?.find((customer) => customer.id === customerId) ?? null;

  function selectCustomer(nextCustomerId: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextCustomerId) {
      nextParams.set('cliente', nextCustomerId);
    } else {
      nextParams.delete('cliente');
    }
    setSearchParams(nextParams, { replace: true });
  }

  return {
    customers: customersQuery.data ?? [],
    customersQuery,
    selectedCustomer,
    selectedCustomerName: selectedCustomer?.name,
    selectCustomer,
  };
}

export function CustomerScopeBar({
  customers,
  selectedCustomer,
  onSelect,
  description = 'Selecione um cliente para consultar dados da conta/API Veeam individual.',
}: {
  customers: CustomerSummary[];
  selectedCustomer: CustomerSummary | null;
  onSelect: (customerId: string) => void;
  description?: string;
}) {
  return (
    <div className="mb-6 rounded-lg border border-border bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold">Escopo da coleta</p>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <select
          className="h-10 min-w-[260px] rounded-md border border-input bg-background px-3 text-sm outline-none ring-ring focus-visible:ring-2"
          value={selectedCustomer?.id ?? ''}
          onChange={(event) => onSelect(event.target.value)}
        >
          <option value="">Selecionar cliente</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function RequireCustomerScope({
  selectedCustomer,
  children,
}: {
  selectedCustomer: CustomerSummary | null;
  children: ReactNode;
}) {
  if (!selectedCustomer) {
    return (
      <SectionCard
        title="Selecione um cliente"
        description="Jobs, repositórios, alarmes, riscos e KPIs coletados das APIs Veeam são exibidos apenas dentro do escopo individual do cliente."
      >
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Escolha um cliente acima ou acesse pela aba de monitoramento no perfil individual.
          </p>
          <Link
            to="/clientes"
            className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Ver clientes
          </Link>
        </div>
      </SectionCard>
    );
  }

  return <>{children}</>;
}
