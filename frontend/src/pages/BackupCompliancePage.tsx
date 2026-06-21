import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, FileCheck, Shield, XCircle } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  getBackupComplianceReport,
  getBackupRestoreTests,
  getBackupEvidence,
} from '../lib/api';
import { formatDate } from '../lib/utils';
import { KpiCard, PageHeader, SectionCard, LoadingState, ErrorState } from '../components/shared/dashboard-ui';
import { CustomerScopeBar, RequireCustomerScope, useCustomerScope } from '../components/shared/customer-scope';
import { Badge } from '../components/ui/badge';
import { SeverityBadge } from '../components/shared/status-badge';

export function BackupCompliancePage() {
  const { token } = useAuth();
  const scope = useCustomerScope();
  const customerName = scope.selectedCustomerName;

  const complianceQuery = useQuery({
    queryKey: ['backup', 'compliance', customerName],
    queryFn: () => getBackupComplianceReport(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  const testsQuery = useQuery({
    queryKey: ['backup', 'restore-tests', customerName],
    queryFn: () => getBackupRestoreTests(token ?? '', customerName),
    enabled: Boolean(token && customerName),
  });

  const evidenceQuery = useQuery({
    queryKey: ['backup', 'evidence'],
    queryFn: () => getBackupEvidence(token ?? ''),
    enabled: Boolean(token),
  });

  if (scope.customersQuery.isLoading) return <LoadingState label="Carregando clientes..." />;
  if (complianceQuery.isLoading && scope.selectedCustomer) return <LoadingState label="Carregando conformidade..." />;
  if (complianceQuery.error) {
    return <ErrorState message={complianceQuery.error instanceof Error ? complianceQuery.error.message : 'Erro desconhecido.'} />;
  }

  const report = complianceQuery.data;
  if (!report && scope.selectedCustomer) return null;

  const rules = [
    { key: '3', label: '3 cópias independentes', status: (report?.kpis.compliance32110 ?? 0) >= 60 },
    { key: '2', label: '2 mídias distintas', status: (report?.kpis.compliance32110 ?? 0) >= 70 },
    { key: '1o', label: '1 cópia offsite', status: (report?.kpis.compliance32110 ?? 0) >= 80 },
    { key: '1i', label: '1 cópia imutável', status: (report?.kpis.compliance32110 ?? 0) >= 75 },
    { key: '0', label: '0 erros não tratados', status: (report?.kpis.bsr ?? 0) >= 98 },
  ];

  return (
    <div>
      <PageHeader
        title="Conformidade 3-2-1-1-0"
        description="Governança de dados, restore tests e evidências no escopo do cliente selecionado."
      />
      <CustomerScopeBar customers={scope.customers} selectedCustomer={scope.selectedCustomer} onSelect={scope.selectCustomer} />
      <RequireCustomerScope selectedCustomer={scope.selectedCustomer}>
        {!report ? null : (
          <>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Score 3-2-1-1-0"
          value={`${report.kpis.compliance32110}%`}
          icon={Shield}
          tone={report.kpis.compliance32110 >= 80 ? 'emerald' : 'amber'}
        />
        <KpiCard
          label="RSR"
          value={`${report.kpis.restoreSuccessRate}%`}
          icon={FileCheck}
          tone={report.kpis.restoreSuccessRate >= 100 ? 'emerald' : 'rose'}
        />
        <KpiCard
          label="Restore tests"
          value={(testsQuery.data ?? []).length}
          icon={CheckCircle2}
          tone="blue"
        />
        <KpiCard
          label="Evidências"
          value={(evidenceQuery.data ?? []).length}
          icon={FileCheck}
          tone="violet"
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <SectionCard title="Regra 3-2-1-1-0" description="Componentes de conformidade de backup">
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.key}
                className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  {rule.status ? (
                    <CheckCircle2 size={18} className="text-success" />
                  ) : (
                    <XCircle size={18} className="text-destructive" />
                  )}
                  <span className="text-sm font-medium">{rule.label}</span>
                </div>
                <Badge variant={rule.status ? 'success' : 'destructive'}>
                  {rule.status ? 'OK' : 'Atenção'}
                </Badge>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Riscos de conformidade">
          <div className="space-y-3">
            {report.risks.map((risk) => (
              <div key={risk.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={risk.severity} />
                  <span className="text-xs text-muted-foreground">{risk.customerName}</span>
                </div>
                <p className="mt-2 text-sm font-medium">{risk.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{risk.mitigation}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Restore tests e evidências" className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Workload</th>
                <th className="pb-3 pr-4 font-medium">Cliente</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 font-medium">Testado em</th>
                <th className="pb-3 font-medium">Evidência</th>
              </tr>
            </thead>
            <tbody>
              {(testsQuery.data ?? []).map((test) => (
                <tr key={test.id} className="border-b border-border/60 last:border-0">
                  <td className="py-3 pr-4 font-medium">{test.workloadName}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{test.customerName}</td>
                  <td className="py-3 pr-4">
                    <Badge variant={test.status === 'success' ? 'success' : 'warning'}>{test.status}</Badge>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{formatDate(test.testedAt)}</td>
                  <td className="py-3">
                    <Badge variant={test.evidenceStatus === 'valid' ? 'success' : 'destructive'}>
                      {test.evidenceStatus}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
          </>
        )}
      </RequireCustomerScope>
    </div>
  );
}
