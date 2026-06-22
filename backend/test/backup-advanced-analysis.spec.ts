import { describe, expect, it } from 'vitest';
import { BackupService } from '../src/modules/backup/backup.service';

describe('Backup advanced Veeam analysis', () => {
  it('mantem infraestrutura avancada segregada por cliente', () => {
    const service = new BackupService();
    const scope = { customerName: 'Industria Beta' };

    const proxies = service.getInfrastructureProxies(scope);
    const sessions = service.getSessions(scope);
    const bottlenecks = service.getPerformanceBottlenecks(scope);

    expect(proxies.length).toBeGreaterThan(0);
    expect(sessions.length).toBeGreaterThan(0);
    expect(bottlenecks.length).toBeGreaterThan(0);
    expect(proxies.every((item) => item.customerName === 'Industria Beta')).toBe(true);
    expect(sessions.every((item) => item.customerName === 'Industria Beta')).toBe(true);
    expect(bottlenecks.every((item) => item.customerName === 'Industria Beta')).toBe(true);
  });

  it('calcula recuperabilidade e candidatos de acao para cliente com risco', () => {
    const service = new BackupService();
    const scope = { customerName: 'Varejo Delta' };

    const recoverability = service.getRecoverabilityOverview(scope);
    const gaps = service.getRecoverabilityGaps(scope);
    const actions = service.getActionPlanCandidates(scope);

    expect(recoverability.recoverabilityScore).toBeLessThan(100);
    expect(gaps.length).toBeGreaterThan(0);
    expect(actions.length).toBeGreaterThan(0);
    expect(actions.every((item) => item.customerName === 'Varejo Delta')).toBe(true);
  });
});
