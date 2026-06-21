import { FormEvent, ReactNode, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  CustomerContract,
  CustomerContractPayload,
  createCustomerContract,
  deleteCustomerContract,
  updateCustomerContract,
} from '../lib/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge, CustomerTabs, ErrorCard, LoadingCard } from './page-ui';
import { useCustomerProfile } from './customer-hooks';

type ContractForm = {
  name: string;
  serviceScope: string;
  startDate: string;
  endDate: string;
  hasPenalty: boolean;
  penaltyNotes: string;
  isActive: boolean;
};

const blankContract: ContractForm = {
  name: '',
  serviceScope: '',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  hasPenalty: false,
  penaltyNotes: '',
  isActive: true,
};

export function CustomerContractsPage() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const { customerId, query } = useCustomerProfile();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContractForm>(blankContract);
  const [message, setMessage] = useState<string | null>(null);
  const customer = query.data;

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Sessao expirada.');
      const payload = toPayload(form);
      return editingId
        ? updateCustomerContract(token, customerId, editingId, payload)
        : createCustomerContract(token, customerId, payload);
    },
    onSuccess: () => {
      setMessage(editingId ? 'Contrato atualizado.' : 'Contrato cadastrado.');
      setEditingId(null);
      setForm(blankContract);
      queryClient.invalidateQueries({ queryKey: ['customer', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Falha ao salvar.'),
  });

  const removeMutation = useMutation({
    mutationFn: (contractId: string) => {
      if (!token) throw new Error('Sessao expirada.');
      return deleteCustomerContract(token, customerId, contractId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer', customerId] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  function edit(contract: CustomerContract) {
    setEditingId(contract.id);
    setForm({
      name: contract.name,
      serviceScope: contract.serviceScope ?? '',
      startDate: contract.startDate,
      endDate: contract.endDate ?? '',
      hasPenalty: contract.hasPenalty,
      penaltyNotes: contract.penaltyNotes ?? '',
      isActive: contract.isActive,
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    saveMutation.mutate();
  }

  if (query.isLoading) return <LoadingCard label="Carregando contratos..." />;
  if (query.error) return <ErrorCard message={query.error instanceof Error ? query.error.message : 'Erro desconhecido.'} />;
  if (!customer) return null;

  return (
    <main>
      <CustomerTabs customer={customer} />
      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            {editingId ? <Edit3 size={18} /> : <Plus size={18} />}
            <h3 className="font-semibold">{editingId ? 'Editar contrato' : 'Novo contrato'}</h3>
          </div>
          <form className="space-y-4" onSubmit={submit}>
            <Field label="Nome">
              <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </Field>
            <Field label="Escopo">
              <Input value={form.serviceScope} onChange={(event) => setForm({ ...form, serviceScope: event.target.value })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Inicio">
                <Input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} required />
              </Field>
              <Field label="Fim">
                <Input type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} />
              </Field>
            </div>
            <Check label="Contrato ativo" checked={form.isActive} onChange={(value) => setForm({ ...form, isActive: value })} />
            <Check label="Possui penalidade" checked={form.hasPenalty} onChange={(value) => setForm({ ...form, hasPenalty: value })} />
            <Field label="Notas de penalidade">
              <Input value={form.penaltyNotes} onChange={(event) => setForm({ ...form, penaltyNotes: event.target.value })} />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={saveMutation.isPending}>Salvar</Button>
              {editingId && (
                <Button type="button" variant="ghost" onClick={() => { setEditingId(null); setForm(blankContract); }}>
                  Cancelar
                </Button>
              )}
              {message && <span className="text-sm text-muted-foreground">{message}</span>}
            </div>
          </form>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Contratos cadastrados</h3>
          <div className="space-y-3">
            {customer.contracts.map((contract) => (
              <div key={contract.id} className="rounded-md border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{contract.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{contract.serviceScope ?? 'Sem escopo'}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {contract.startDate} ate {contract.endDate ?? 'indeterminado'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={contract.hasPenalty ? 'rose' : 'slate'}>
                      {contract.hasPenalty ? 'Penalidade' : 'Sem penalidade'}
                    </Badge>
                    <Button type="button" variant="ghost" onClick={() => edit(contract)}>
                      <Edit3 size={15} />
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => removeMutation.mutate(contract.id)}>
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
                {contract.penaltyNotes && <p className="mt-3 text-sm">{contract.penaltyNotes}</p>}
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}

function toPayload(form: ContractForm): CustomerContractPayload {
  return {
    name: form.name,
    serviceScope: form.serviceScope || null,
    startDate: form.startDate,
    endDate: form.endDate || null,
    hasPenalty: form.hasPenalty,
    penaltyNotes: form.penaltyNotes || null,
    isActive: form.isActive,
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
