import { Badge, BadgeVariant } from '../ui/badge';

export function jobStatusVariant(status: string): BadgeVariant {
  if (status === 'success') return 'success';
  if (status === 'failed') return 'destructive';
  if (status === 'warning' || status === 'running') return 'warning';
  return 'secondary';
}

export function jobStatusLabel(status: string) {
  const labels: Record<string, string> = {
    success: 'Sucesso',
    failed: 'Falha',
    warning: 'Alerta',
    running: 'Em execução',
    not_run: 'Não executado',
  };
  return labels[status] ?? status;
}

export function severityVariant(severity: string): BadgeVariant {
  if (severity === 'critical' || severity === 'high') return 'destructive';
  if (severity === 'medium') return 'warning';
  return 'secondary';
}

export function JobStatusBadge({ status }: { status: string }) {
  return <Badge variant={jobStatusVariant(status)}>{jobStatusLabel(status)}</Badge>;
}

export function SeverityBadge({ severity }: { severity: string }) {
  const labels: Record<string, string> = {
    critical: 'Crítico',
    high: 'Alto',
    medium: 'Médio',
    low: 'Baixo',
  };
  return <Badge variant={severityVariant(severity)}>{labels[severity] ?? severity}</Badge>;
}
