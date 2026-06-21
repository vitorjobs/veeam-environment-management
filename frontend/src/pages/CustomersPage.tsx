import { FormEvent, ReactNode, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  CustomerCriticality,
  CustomerPayload,
  CustomerSummary,
  createCustomer,
  deleteCustomer,
  getCustomers,
  updateCustomer,
} from '../lib/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge, ErrorCard, LoadingCard, PageTitle, criticalityTone } from './page-ui';

type CustomerForm = {
  name: string;
  segment: string;
  criticality: CustomerCriticality;
  serviceWindow: string;
  differentiatedService: boolean;
  hasServiceCatalog: boolean;
  hasPriorityMatrix: boolean;
  hasOfficialSeverity: boolean;
  monthlyReports: boolean;
  periodicMeetings: boolean;
  slaMeasurementMethod: string;
  slaValidator: string;
};

const blankForm: CustomerForm = {
  name: '',
  segment: '',
  criticality: 'medium',
  serviceWindow: '8x5',
  differentiatedService: false,
  hasServiceCatalog: true,
  hasPriorityMatrix: true,
  hasOfficialSeverity: true,
  monthlyReports: false,
  periodicMeetings: false,
  slaMeasurementMethod: 'Cadastro contratual + status Veeam normalizado',
  slaValidator: 'Gestao de Operacao Backup',
};

export function CustomersPage() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CustomerForm>(blankForm);
  const [message, setMessage] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['customers'],
    queryFn: () => getCustomers(token ?? ''),
    enabled: Boolean(token),
  });

  const selectedCustomer = useMemo(
    () => data?.find((customer) => customer.id === editingId) ?? null,
    [data, editingId],
  );

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Sessao expirada.');
      const payload = toPayload(form);
      return editingId ? updateCustomer(token, editingId, payload) : createCustomer(token, payload);
    },
    onSuccess: (customer) => {
      setMessage(editingId ? 'Cliente atualizado.' : 'Cliente cadastrado.');
      setEditingId(null);
      setForm(blankForm);
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
      if (!editingId && 'id' in customer) navigate(`/clientes/${customer.id}`);
    },
    onError: (mutationError) => {
      setMessage(mutationError instanceof Error ? mutationError.message : 'Falha ao salvar cliente.');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (customerId: string) => {
      if (!token) throw new Error('Sessao expirada.');
      return deleteCustomer(token, customerId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
    },
  });

  function startEdit(customer: CustomerSummary) {
    setEditingId(customer.id);
    setForm({
      name: customer.name,
      segment: customer.segment ?? '',
      criticality: customer.criticality,
      serviceWindow: customer.serviceWindow,
      differentiatedService: customer.differentiatedService,
      hasServiceCatalog: customer.hasServiceCatalog,
      hasPriorityMatrix: customer.hasPriorityMatrix,
      hasOfficialSeverity: customer.hasOfficialSeverity,
      monthlyReports: customer.monthlyReports,
      periodicMeetings: customer.periodicMeetings,
      slaMeasurementMethod: customer.slaMeasurementMethod ?? '',
      slaValidator: customer.slaValidator ?? '',
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    saveMutation.mutate();
  }

  if (isLoading) return <LoadingCard label="Carregando clientes..." />;
  if (error) return <ErrorCard message={error instanceof Error ? error.message : 'Erro desconhecido.'} />;

  return (
    <main>
      <PageTitle
        title="Clientes"
        detail="CRUD de clientes, contratos, SLAs, ativos e monitoramentos segregados por cliente."
      />

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            {editingId ? <Edit3 size={18} /> : <Plus size={18} />}
            <h3 className="font-semibold">{editingId ? 'Editar cliente' : 'Novo cliente'}</h3>
          </div>
          {selectedCustomer && (
            <p className="mb-4 text-sm text-muted-foreground">Editando {selectedCustomer.name}</p>
          )}
          <form className="space-y-4" onSubmit={submit}>
            <Field label="Nome">
              <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Segmento">
                <Input value={form.segment} onChange={(event) => setForm({ ...form, segment: event.target.value })} />
              </Field>
              <Field label="Atendimento">
                <Select
                  value={form.serviceWindow}
                  onChange={(value) => setForm({ ...form, serviceWindow: value })}
                  options={['8x5', '12x5', '24x7', 'mixed', 'custom']}
                />
              </Field>
            </div>
            <Field label="Criticidade">
              <Select
                value={form.criticality}
                onChange={(value) => setForm({ ...form, criticality: value as CustomerCriticality })}
                options={['critical', 'high', 'medium', 'low']}
              />
            </Field>
            <div className="grid gap-2 sm:grid-cols-2">
              <Check label="Atendimento diferenciado" checked={form.differentiatedService} onChange={(value) => setForm({ ...form, differentiatedService: value })} />
              <Check label="Catalogo de servicos" checked={form.hasServiceCatalog} onChange={(value) => setForm({ ...form, hasServiceCatalog: value })} />
              <Check label="Matriz de prioridade" checked={form.hasPriorityMatrix} onChange={(value) => setForm({ ...form, hasPriorityMatrix: value })} />
              <Check label="Severidade oficial" checked={form.hasOfficialSeverity} onChange={(value) => setForm({ ...form, hasOfficialSeverity: value })} />
              <Check label="Relatorio mensal" checked={form.monthlyReports} onChange={(value) => setForm({ ...form, monthlyReports: value })} />
              <Check label="Reuniao periodica" checked={form.periodicMeetings} onChange={(value) => setForm({ ...form, periodicMeetings: value })} />
            </div>
            <Field label="Como o SLA e medido">
              <Input value={form.slaMeasurementMethod} onChange={(event) => setForm({ ...form, slaMeasurementMethod: event.target.value })} />
            </Field>
            <Field label="Quem valida o SLA">
              <Input value={form.slaValidator} onChange={(event) => setForm({ ...form, slaValidator: event.target.value })} />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={saveMutation.isPending}>
                {editingId ? 'Salvar' : 'Cadastrar'}
              </Button>
              {editingId && (
                <Button type="button" variant="ghost" onClick={() => { setEditingId(null); setForm(blankForm); }}>
                  Cancelar
                </Button>
              )}
              {message && <span className="text-sm text-muted-foreground">{message}</span>}
            </div>
          </form>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Lista de clientes</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2">Cliente</th>
                  <th className="py-2">Criticidade</th>
                  <th className="py-2">Atendimento</th>
                  <th className="py-2">Contratos</th>
                  <th className="py-2">Monitoramentos</th>
                  <th className="py-2">Acoes</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((customer) => (
                  <tr key={customer.id} className="border-t border-border">
                    <td className="py-3">
                      <Link className="font-medium text-primary" to={`/clientes/${customer.id}`}>
                        {customer.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">{customer.segment ?? 'Sem segmento'}</p>
                    </td>
                    <td className="py-3">
                      <Badge tone={criticalityTone(customer.criticality)}>{customer.criticalityLabel}</Badge>
                    </td>
                    <td className="py-3">{customer.serviceWindow}</td>
                    <td className="py-3">{customer.contracts.length}</td>
                    <td className="py-3">{customer.monitorings.length}</td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <Button type="button" variant="ghost" onClick={() => startEdit(customer)}>
                          <Edit3 size={15} />
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => removeMutation.mutate(customer.id)}>
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </main>
  );
}

function toPayload(form: CustomerForm): CustomerPayload {
  return {
    ...form,
    segment: form.segment || null,
    slaMeasurementMethod: form.slaMeasurementMethod || null,
    slaValidator: form.slaValidator || null,
  };
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      className="flex h-10 w-full rounded-md border border-border bg-card px-3 py-2 text-sm outline-none ring-primary focus:ring-2"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
