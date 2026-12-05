import { describe, expect, it } from 'vitest';
import { incidentWorkbook } from './exports';
import type { Incident } from '../types';

describe('incidentWorkbook', () => {
  it('creates a readable XLSX workbook with the incident rows', async () => {
    const blob = await incidentWorkbook([
      {
        id: 'incident-001',
        code: 'INC-001',
        buildingId: 'building-001',
        building: { id: 'building-001', name: 'Edificio Norte', floors: [], createdAt: '2026-12-01' },
        domain: 'seguridad',
        maintenanceType: 'correctivo',
        type: 'infraestructura',
        severity: 'alta',
        status: 'activa',
        symptomText: 'Fuga de agua',
        affectedAt: '2026-12-05',
        createdBy: 'user-001',
        createdAt: '2026-12-05T12:00:00.000Z',
        updatedAt: '2026-12-05T12:00:00.000Z',
      } satisfies Incident,
    ]);

    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    const { Workbook } = await import('exceljs');
    const workbook = new Workbook();
    await workbook.xlsx.load(await blob.arrayBuffer());

    const rows = workbook.getWorksheet('Incidencias demo')?.getSheetValues();
    expect(rows?.[1]).toEqual([undefined, 'Código', 'Edificio', 'Síntoma', 'Estado', 'Prioridad', 'Fecha']);
    expect(rows?.[2]).toEqual([undefined, 'INC-001', 'Edificio Norte', 'Fuga de agua', 'activa', 'alta', '2026-12-05']);
  });
});
