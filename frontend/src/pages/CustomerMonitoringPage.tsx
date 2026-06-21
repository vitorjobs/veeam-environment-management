import { FormEvent, ReactNode, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  CreateCustomerMonitoringPayload,
  CustomerMonitoring,
  UpdateMonitoringPayload,
  createCustomerMonitoring,
  deleteCustomerMonitoring,
  updateCustomerMonitoring,
} from '../lib/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge, CustomerTabs, ErrorCard, LoadingCard, statusTone } from './page-ui';
import { useCustomerProfile } from './customer-hooks';

type MonitoringForm = {
  editingId: string | null;
  name: string;
  vbrEndpoint: string;
  vbrUsername: string;
  vbrPassword: string;
  oneEndpoint: string;
  oneUsername: string;
  onePassword: string;
  mockMode: boolean;
  enabled: boolean;
  collectionIntervalMinutes: number;
};

const blankForm: MonitoringForm = {
  editingId: null,
  name: '',
  vbrEndpoint: '',
  vbrUsername: '',
  vbrPassword: '',
  oneEndpoint: '',
  oneUsername: '',
  onePassword: '',
  mockMode: true,
  enabled: true,
  collectionIntervalMinutes: 30,
};

export function CustomerMonitoringPage() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const { customerId, query } = useCustomerProfile();
  const [form, setForm] = useState<MonitoringForm>(blankForm);
  const [message, setMessage] = useState<string | null>(null);
  const customer = query.data;

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Sessao expirada.');
      if (form.editingId) {
        return updateCustomerMonitoring(token, customerId, form.editingId, updatePayload(form));
      }
      return createCustomerMonitoring(token, customerId, createPayload(form));
    },
    onSuccess: () => {
      setForm(blankForm);
      setMessage('Monitoramento salvo.');
      queryClient.invalidateQueries({ queryKey: ['customer', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customer-overview', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Falha ao salvar.'),
  });

  const removeMutation = useMutation({
    mutationFn: (monitoringId: string) => {
      if (!token) throw new Error('Sessao expirada.');
      return deleteCustomerMonitoring(token, customerId, monitoringId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customer-overview', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  function edit(monitoring: CustomerMonitoring) {
    setForm({
      ...blankForm,
      editingId: monitoring.id,
      name: monitoring.name,
      mockMode: monitoring.mockMode,
      enabled: monitoring.enabled,
      collectionIntervalMinutes: monitoring.collectionIntervalMinutes,
      vbrEndpoint: monitoring.type === 'veeam_vbr' ? monitoring.endpoint : '',
      vbrUsername: monitoring.type === 'veeam_vbr' ? monitoring.username ?? '' : '',
      oneEndpoint: monitoring.type === 'veeam_one' ? monitoring.endpoint : '',
      oneUsername: monitoring.type === 'veeam_one' ? monitoring.username ?? '' : '',
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    saveMutation.mutate();
  }

  if (query.isLoading) return <LoadingCard label="Carregando monitoramentos..." />;
  if (query.error) return <ErrorCard message={query.error instanceof Error ? query.error.message : 'Erro desconhecido.'} />;
  if (!customer) return null;

  return (
    <main>
      <CustomerTabs customer={customer} />
      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            {form.editingId ? <Edit3 size={18} /> : <Plus size={18} />}
            <h3 className="font-semibold">
              {form.editingId ? 'Editar monitoramento' : 'Novo monitoramento de cliente'}
            </h3>
          </div>
          <form className="space-y-4" onSubmit={submit}>
            <Field label="Nome">
              <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Monitoramento principal" />
            </Field>
            {!form.editingId && (
              <div className="grid gap-4 lg:grid-cols-2">
                <EndpointBlock
                  title="Veeam Backup VBR"
                  endpoint={form.vbrEndpoint}
                  username={form.vbrUsername}
                  password={form.vbrPassword}
                  setEndpoint={(value) => setForm({ ...form, vbrEndpoint: value })}
                  setUsername={(value) => setForm({ ...form, vbrUsername: value })}
                  setPassword={(value) => setForm({ ...form, vbrPassword: value })}
                />
                <EndpointBlock
                  title="Veeam ONE"
                  endpoint={form.oneEndpoint}
                  username={form.oneUsername}
                  password={form.onePassword}
                  setEndpoint={(value) => setForm({ ...form, oneEndpoint: value })}
                  setUsername={(value) => setForm({ ...form, oneUsername: value })}
                  setPassword={(value) => setForm({ ...form, onePassword: value })}
                />
              </div>
            )}
            {form.editingId && (
              <EndpointBlock
                title={form.vbrEndpoint ? 'Veeam Backup VBR' : 'Veeam ONE'}
                endpoint={form.vbrEndpoint || form.oneEndpoint}
                username={form.vbrUsername || form.oneUsername}
                password={form.vbrPassword || form.onePassword}
                setEndpoint={(value) => form.vbrEndpoint ? setForm({ ...form, vbrEndpoint: value }) : setForm({ ...form, oneEndpoint: value })}
                setUsername={(value) => form.vbrEndpoint ? setForm({ ...form, vbrUsername: value }) : setForm({ ...form, oneUsername: value })}
                setPassword={(value) => form.vbrEndpoint ? setForm({ ...form, vbrPassword: value }) : setForm({ ...form, onePassword: value })}
              />
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              <Check label="Mock" checked={form.mockMode} onChange={(value) => setForm({ ...form, mockMode: value })} />
              <Check label="Ativo" checked={form.enabled} onChange={(value) => setForm({ ...form, enabled: value })} />
              <Field label="Intervalo min">
                <Input type="number" min={5} max={1440} value={form.collectionIntervalMinutes} onChange={(event) => setForm({ ...form, collectionIntervalMinutes: Number(event.target.value) })} />
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={saveMutation.isPending}>Salvar</Button>
              {form.editingId && <Button type="button" variant="ghost" onClick={() => setForm(blankForm)}>Cancelar</Button>}
              {message && <span className="text-sm text-muted-foreground">{message}</span>}
            </div>
          </form>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Monitoramentos cadastrados</h3>
          <div className="space-y-3">
            {customer.monitorings.map((monitoring) => (
              <div key={monitoring.id} className="rounded-md border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Badge tone={statusTone(monitoring.status)}>{monitoring.status}</Badge>
                    <p className="mt-2 font-medium">{monitoring.name}</p>
                    <p className="text-sm text-muted-foreground">{monitoring.endpoint}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {monitoring.type === 'veeam_vbr' ? 'VBR' : 'Veeam ONE'} · {monitoring.collectionIntervalMinutes} min
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => edit(monitoring)}><Edit3 size={15} /></Button>
                    <Button type="button" variant="ghost" onClick={() => removeMutation.mutate(monitoring.id)}><Trash2 size={15} /></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}

function createPayload(form: MonitoringForm): CreateCustomerMonitoringPayload {
  return {
    name: form.name || undefined,
    mockMode: form.mockMode,
    collectionIntervalMinutes: form.collectionIntervalMinutes,
    vbr: form.vbrEndpoint ? {
      endpoint: form.vbrEndpoint,
      username: form.vbrUsername || undefined,
      password: form.vbrPassword || undefined,
      apiVersion: '1.3-rev1',
    } : undefined,
    one: form.oneEndpoint ? {
      endpoint: form.oneEndpoint,
      username: form.oneUsername || undefined,
      password: form.onePassword || undefined,
    } : undefined,
  };
}

function updatePayload(form: MonitoringForm): UpdateMonitoringPayload {
  const endpoint = form.vbrEndpoint || form.oneEndpoint;
  const username = form.vbrUsername || form.oneUsername;
  const password = form.vbrPassword || form.onePassword;
  return {
    name: form.name,
    endpoint,
    username,
    password: password || undefined,
    apiVersion: form.vbrEndpoint ? '1.3-rev1' : undefined,
    mockMode: form.mockMode,
    enabled: form.enabled,
    collectionIntervalMinutes: form.collectionIntervalMinutes,
  };
}

function EndpointBlock({
  title,
  endpoint,
  username,
  password,
  setEndpoint,
  setUsername,
  setPassword,
}: {
  title: string;
  endpoint: string;
  username: string;
  password: string;
  setEndpoint: (value: string) => void;
  setUsername: (value: string) => void;
  setPassword: (value: string) => void;
}) {
  return (
    <div className="space-y-3 rounded-md border border-border bg-muted/40 p-4">
      <p className="text-sm font-semibold">{title}</p>
      <Input value={endpoint} onChange={(event) => setEndpoint(event.target.value)} placeholder="URL ou IP" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Usuario" />
        <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Senha" />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
