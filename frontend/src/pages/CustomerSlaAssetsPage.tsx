import { FormEvent, ReactNode, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  CriticalAsset,
  CriticalAssetPayload,
  CustomerCriticality,
  CustomerSla,
  CustomerSlaPayload,
  createCriticalAsset,
  createCustomerSla,
  deleteCriticalAsset,
  deleteCustomerSla,
  updateCriticalAsset,
  updateCustomerSla,
} from '../lib/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge, CustomerTabs, ErrorCard, LoadingCard, criticalityTone, numberOrNull } from './page-ui';
import { useCustomerProfile } from './customer-hooks';

type SlaForm = {
  id: string | null;
  severity: CustomerCriticality;
  serviceType: string;
  responseMinutes: string;
  resolutionMinutes: string;
  rpoMinutes: string;
  rtoMinutes: string;
  businessHours: string;
  isSensitive: boolean;
  measurementNotes: string;
};

type AssetForm = {
  id: string | null;
  name: string;
  assetType: string;
  serviceName: string;
  criticality: CustomerCriticality;
  rpoMinutes: string;
  rtoMinutes: string;
};

const blankSla: SlaForm = {
  id: null,
  severity: 'medium',
  serviceType: 'Backup e recuperacao',
  responseMinutes: '',
  resolutionMinutes: '',
  rpoMinutes: '',
  rtoMinutes: '',
  businessHours: '8x5',
  isSensitive: false,
  measurementNotes: '',
};

const blankAsset: AssetForm = {
  id: null,
  name: '',
  assetType: '',
  serviceName: 'Backup VM',
  criticality: 'medium',
  rpoMinutes: '',
  rtoMinutes: '',
};

export function CustomerSlaAssetsPage() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const { customerId, query } = useCustomerProfile();
  const [slaForm, setSlaForm] = useState<SlaForm>(blankSla);
  const [assetForm, setAssetForm] = useState<AssetForm>(blankAsset);
  const [message, setMessage] = useState<string | null>(null);
  const customer = query.data;

  const saveSla = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Sessao expirada.');
      const payload = slaPayload(slaForm);
      return slaForm.id
        ? updateCustomerSla(token, customerId, slaForm.id, payload)
        : createCustomerSla(token, customerId, payload);
    },
    onSuccess: () => {
      setSlaForm(blankSla);
      refresh(queryClient, customerId);
      setMessage('SLA salvo.');
    },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Falha ao salvar SLA.'),
  });

  const removeSla = useMutation({
    mutationFn: (slaId: string) => {
      if (!token) throw new Error('Sessao expirada.');
      return deleteCustomerSla(token, customerId, slaId);
    },
    onSuccess: () => refresh(queryClient, customerId),
  });

  const saveAsset = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Sessao expirada.');
      const payload = assetPayload(assetForm);
      return assetForm.id
        ? updateCriticalAsset(token, customerId, assetForm.id, payload)
        : createCriticalAsset(token, customerId, payload);
    },
    onSuccess: () => {
      setAssetForm(blankAsset);
      refresh(queryClient, customerId);
      setMessage('Ativo salvo.');
    },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Falha ao salvar ativo.'),
  });

  const removeAsset = useMutation({
    mutationFn: (assetId: string) => {
      if (!token) throw new Error('Sessao expirada.');
      return deleteCriticalAsset(token, customerId, assetId);
    },
    onSuccess: () => refresh(queryClient, customerId),
  });

  if (query.isLoading) return <LoadingCard label="Carregando SLAs e ativos..." />;
  if (query.error) return <ErrorCard message={query.error instanceof Error ? query.error.message : 'Erro desconhecido.'} />;
  if (!customer) return null;

  return (
    <main>
      <CustomerTabs customer={customer} />
      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <Header title={slaForm.id ? 'Editar SLA' : 'Novo SLA'} />
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); saveSla.mutate(); }}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Severidade">
                <Select value={slaForm.severity} options={['critical', 'high', 'medium', 'low']} onChange={(value) => setSlaForm({ ...slaForm, severity: value as CustomerCriticality })} />
              </Field>
              <Field label="Janela">
                <Select value={slaForm.businessHours} options={['8x5', '12x5', '24x7', 'mixed', 'custom']} onChange={(value) => setSlaForm({ ...slaForm, businessHours: value })} />
              </Field>
            </div>
            <Field label="Tipo de servico">
              <Input value={slaForm.serviceType} onChange={(event) => setSlaForm({ ...slaForm, serviceType: event.target.value })} required />
            </Field>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Resposta min"><Input type="number" value={slaForm.responseMinutes} onChange={(event) => setSlaForm({ ...slaForm, responseMinutes: event.target.value })} /></Field>
              <Field label="Resolucao min"><Input type="number" value={slaForm.resolutionMinutes} onChange={(event) => setSlaForm({ ...slaForm, resolutionMinutes: event.target.value })} /></Field>
              <Field label="RPO min"><Input type="number" value={slaForm.rpoMinutes} onChange={(event) => setSlaForm({ ...slaForm, rpoMinutes: event.target.value })} /></Field>
              <Field label="RTO min"><Input type="number" value={slaForm.rtoMinutes} onChange={(event) => setSlaForm({ ...slaForm, rtoMinutes: event.target.value })} /></Field>
            </div>
            <Check label="SLA sensivel" checked={slaForm.isSensitive} onChange={(value) => setSlaForm({ ...slaForm, isSensitive: value })} />
            <Field label="Notas de medicao">
              <Input value={slaForm.measurementNotes} onChange={(event) => setSlaForm({ ...slaForm, measurementNotes: event.target.value })} />
            </Field>
            <Actions editing={Boolean(slaForm.id)} onCancel={() => setSlaForm(blankSla)} />
          </form>
          <List>
            {customer.slas.map((sla) => (
              <SlaRow key={sla.id} sla={sla} onEdit={() => setSlaForm(fromSla(sla))} onRemove={() => removeSla.mutate(sla.id)} />
            ))}
          </List>
        </Card>

        <Card>
          <Header title={assetForm.id ? 'Editar ativo' : 'Novo ativo critico'} />
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); saveAsset.mutate(); }}>
            <Field label="Nome">
              <Input value={assetForm.name} onChange={(event) => setAssetForm({ ...assetForm, name: event.target.value })} required />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tipo">
                <Input value={assetForm.assetType} onChange={(event) => setAssetForm({ ...assetForm, assetType: event.target.value })} required />
              </Field>
              <Field label="Servico">
                <Input value={assetForm.serviceName} onChange={(event) => setAssetForm({ ...assetForm, serviceName: event.target.value })} required />
              </Field>
            </div>
            <Field label="Criticidade">
              <Select value={assetForm.criticality} options={['critical', 'high', 'medium', 'low']} onChange={(value) => setAssetForm({ ...assetForm, criticality: value as CustomerCriticality })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="RPO min"><Input type="number" value={assetForm.rpoMinutes} onChange={(event) => setAssetForm({ ...assetForm, rpoMinutes: event.target.value })} /></Field>
              <Field label="RTO min"><Input type="number" value={assetForm.rtoMinutes} onChange={(event) => setAssetForm({ ...assetForm, rtoMinutes: event.target.value })} /></Field>
            </div>
            <Actions editing={Boolean(assetForm.id)} onCancel={() => setAssetForm(blankAsset)} />
          </form>
          <List>
            {customer.criticalAssets.map((asset) => (
              <AssetRow key={asset.id} asset={asset} onEdit={() => setAssetForm(fromAsset(asset))} onRemove={() => removeAsset.mutate(asset.id)} />
            ))}
          </List>
          {message && <p className="mt-4 text-sm text-muted-foreground">{message}</p>}
        </Card>
      </section>
    </main>
  );
}

function refresh(queryClient: ReturnType<typeof useQueryClient>, customerId: string) {
  queryClient.invalidateQueries({ queryKey: ['customer', customerId] });
  queryClient.invalidateQueries({ queryKey: ['customer-overview', customerId] });
  queryClient.invalidateQueries({ queryKey: ['customers'] });
}

function slaPayload(form: SlaForm): CustomerSlaPayload {
  return {
    severity: form.severity,
    serviceType: form.serviceType,
    responseMinutes: numberOrNull(form.responseMinutes),
    resolutionMinutes: numberOrNull(form.resolutionMinutes),
    rpoMinutes: numberOrNull(form.rpoMinutes),
    rtoMinutes: numberOrNull(form.rtoMinutes),
    businessHours: form.businessHours,
    isSensitive: form.isSensitive,
    measurementNotes: form.measurementNotes || null,
  };
}

function assetPayload(form: AssetForm): CriticalAssetPayload {
  return {
    name: form.name,
    assetType: form.assetType,
    serviceName: form.serviceName,
    criticality: form.criticality,
    rpoMinutes: numberOrNull(form.rpoMinutes),
    rtoMinutes: numberOrNull(form.rtoMinutes),
  };
}

function fromSla(sla: CustomerSla): SlaForm {
  return {
    id: sla.id,
    severity: sla.severity,
    serviceType: sla.serviceType,
    responseMinutes: String(sla.responseMinutes ?? ''),
    resolutionMinutes: String(sla.resolutionMinutes ?? ''),
    rpoMinutes: String(sla.rpoMinutes ?? ''),
    rtoMinutes: String(sla.rtoMinutes ?? ''),
    businessHours: sla.businessHours,
    isSensitive: sla.isSensitive,
    measurementNotes: '',
  };
}

function fromAsset(asset: CriticalAsset): AssetForm {
  return {
    id: asset.id,
    name: asset.name,
    assetType: asset.assetType,
    serviceName: asset.serviceName,
    criticality: asset.criticality,
    rpoMinutes: String(asset.rpoMinutes ?? ''),
    rtoMinutes: String(asset.rtoMinutes ?? ''),
  };
}

function Header({ title }: { title: string }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Plus size={18} />
      <h3 className="font-semibold">{title}</h3>
    </div>
  );
}

function Actions({ editing, onCancel }: { editing: boolean; onCancel: () => void }) {
  return (
    <div className="flex gap-3">
      <Button type="submit">Salvar</Button>
      {editing && <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>}
    </div>
  );
}

function List({ children }: { children: ReactNode }) {
  return <div className="mt-6 space-y-3">{children}</div>;
}

function SlaRow({ sla, onEdit, onRemove }: { sla: CustomerSla; onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone={criticalityTone(sla.severity)}>{sla.severityLabel}</Badge>
          <p className="mt-2 font-medium">{sla.serviceType}</p>
          <p className="text-sm text-muted-foreground">Resposta {sla.responseLabel} · Resolucao {sla.resolutionLabel} · RPO {sla.rpoLabel} · RTO {sla.rtoLabel}</p>
        </div>
        <RowActions onEdit={onEdit} onRemove={onRemove} />
      </div>
    </div>
  );
}

function AssetRow({ asset, onEdit, onRemove }: { asset: CriticalAsset; onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone={criticalityTone(asset.criticality)}>{asset.criticalityLabel}</Badge>
          <p className="mt-2 font-medium">{asset.name}</p>
          <p className="text-sm text-muted-foreground">{asset.assetType} · {asset.serviceName} · RPO {asset.rpoLabel} · RTO {asset.rtoLabel}</p>
        </div>
        <RowActions onEdit={onEdit} onRemove={onRemove} />
      </div>
    </div>
  );
}

function RowActions({ onEdit, onRemove }: { onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="flex gap-2">
      <Button type="button" variant="ghost" onClick={onEdit}><Edit3 size={15} /></Button>
      <Button type="button" variant="ghost" onClick={onRemove}><Trash2 size={15} /></Button>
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

function Select({ value, options, onChange }: { value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <select className="flex h-10 w-full rounded-md border border-border bg-card px-3 py-2 text-sm outline-none ring-primary focus:ring-2" value={value} onChange={(event) => onChange(event.target.value)}>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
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
