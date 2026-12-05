import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, resetDemo } from './client';

describe('InciNet demo API boundary', () => {
  beforeEach(() => resetDemo());

  it('serves seeded incidents through the in-memory adapter without making network requests', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const response = await apiClient.get('/incidents', { params: { limit: 100 } });

    expect(response.data.data.length).toBeGreaterThan(0);
    expect(response.data.data.every((incident: { id: string }) => incident.id.startsWith('demo-'))).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('rejects incorrect demo credentials with an unauthorized status', async () => {
    await expect(apiClient.post('/auth/login', { email: 'attacker@example.test', password: 'wrong-password' }))
      .rejects.toMatchObject({ response: { status: 401 } });
  });

  it('clears incident changes when the demo session resets', async () => {
    await apiClient.post('/incidents', { buildingId: 'lumen', symptomText: 'Incidencia temporal de prueba' });
    const beforeReset = await apiClient.get('/incidents', { params: { limit: 100 } });
    expect(beforeReset.data.data.some((incident: { symptomText: string }) => incident.symptomText === 'Incidencia temporal de prueba')).toBe(true);

    resetDemo();
    const afterReset = await apiClient.get('/incidents', { params: { limit: 100 } });
    expect(afterReset.data.data.some((incident: { symptomText: string }) => incident.symptomText === 'Incidencia temporal de prueba')).toBe(false);
  });
});
