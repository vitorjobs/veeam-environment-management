import { describe, expect, it } from 'vitest';
import { VeeamOneConnector } from '../src/modules/connectors/veeam-one/veeam-one.connector';
import { VeeamVbrConnector } from '../src/modules/connectors/veeam-vbr/veeam-vbr.connector';

describe('Veeam connectors', () => {
  it('testa VBR em modo mock sem chamar API externa', async () => {
    const connector = new VeeamVbrConnector();
    const result = await connector.testConnection({
      endpoint: 'https://vbr.mock.local:9419',
      username: 'svc',
      password: 'secret',
      apiVersion: '1.3-rev1',
      mockMode: true,
    });

    expect(result.ok).toBe(true);
    expect(result.mode).toBe('mock');
    expect(result.source).toBe('veeam_vbr');
  });

  it('retorna jobs VBR ficticios para alimentar dashboards iniciais', async () => {
    const connector = new VeeamVbrConnector();
    const jobs = await connector.fetchJobs();

    expect(jobs.length).toBeGreaterThan(0);
    expect(jobs.some((job) => job.status === 'failed')).toBe(true);
    expect(connector.getLastSync()).toBeInstanceOf(Date);
  });

  it('testa Veeam ONE em modo mock sem chamar API externa', async () => {
    const connector = new VeeamOneConnector();
    const result = await connector.testConnection({
      endpoint: 'https://one.mock.local',
      username: 'svc',
      password: 'secret',
      mockMode: true,
    });

    expect(result.ok).toBe(true);
    expect(result.mode).toBe('mock');
    expect(result.source).toBe('veeam_one');
  });
});
