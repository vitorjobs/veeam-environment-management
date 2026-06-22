import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { BackupController } from '../src/modules/backup/backup.controller';
import { BackupService } from '../src/modules/backup/backup.service';

describe('BackupController advanced Veeam routes', () => {
  it('exige escopo em rotas avancadas', () => {
    const controller = new BackupController(new BackupService());

    expect(() => controller.infrastructureProxies()).toThrow(BadRequestException);
  });

  it('retorna dados avancados quando customerName e informado', () => {
    const controller = new BackupController(new BackupService());

    const proxies = controller.infrastructureProxies('Hospital Alfa');
    const recoverability = controller.recoverabilityOverview('Hospital Alfa');
    const insights = controller.insights('Hospital Alfa');

    expect(proxies.length).toBeGreaterThan(0);
    expect(proxies.every((item) => item.customerName === 'Hospital Alfa')).toBe(true);
    expect(recoverability.customerName).toBe('Hospital Alfa');
    expect(insights.every((item) => item.customerName === 'Hospital Alfa')).toBe(true);
  });
});
