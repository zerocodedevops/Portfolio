import type { Building, Company, Incident, IncidentAction, IncidentAttachment, User, WorkOrder } from '../types';
import { createMapBuildings } from './mapBuildings';

export const demoPassword = 'incinet-demo';
export const demoEmail = 'admin@incinet.example';
export const company: Company = { id: 'demo-company', name: 'Operaciones Horizonte (demo)', isInternal: true };
export const provider: Company = { id: 'demo-provider', name: 'Soporte Atlas (demo)', isInternal: false };

export function createDemoData() {
  const now = new Date();
  const day = (offset: number) => new Date(+now + offset * 86_400_000).toISOString();
  const originalBuildings: Building[] = [
    { id: 'lumen', name: 'Edificio Lumen (demo)', region: 'Distrito Centro', address: 'Sector ficticio A', floors: ['PB', '1', '2'], latitude: 40.41, longitude: -3.70, createdAt: day(-30) },
    { id: 'nexo', name: 'Centro Nexo (demo)', region: 'Distrito Norte', address: 'Sector ficticio B', floors: ['PB', '1'], latitude: 40.48, longitude: -3.65, createdAt: day(-30) },
    { id: 'prisma', name: 'Torre Prisma (demo)', region: 'Distrito Sur', address: 'Sector ficticio C', floors: ['PB', '1', '2', '3'], latitude: 40.36, longitude: -3.76, createdAt: day(-30) },
  ];
  const buildings = [...originalBuildings, ...createMapBuildings(day(-30))];
  const admin: User = { id: 'demo-admin', name: 'Administración Demo', email: demoEmail, role: 'admin', companyId: company.id, company, createdAt: day(-30) };
  const users: User[] = [admin, { id: 'demo-technician', name: 'Técnico de ejemplo', email: 'tecnico@incinet.example', role: 'proveedor_externo', companyId: provider.id, company: provider, createdAt: day(-30) }];
  const incidents: Incident[] = [
    ['activa', 'critica', 'alarma', 'Aviso de acceso fuera de horario en el edificio ficticio.'],
    ['pospuesta', 'media', 'averia', 'Lectura irregular en el sensor de temperatura.'],
    ['pendiente_validacion', 'alta', 'averia', 'Comprobar el resultado de la revisión del cuadro eléctrico.'],
    ['cerrada', 'baja', 'averia', 'Iluminación de la planta baja restablecida.'],
    ['activa', 'media', 'averia', 'Inspección preventiva del sistema de climatización.'],
  ].map(([status, severity, type, symptomText], i): Incident => ({
    id: 'demo-' + (i + 1), code: 'DEMO-' + (i + 1), buildingId: originalBuildings[i % originalBuildings.length].id,
    domain: i === 0 ? 'seguridad' : 'cis', maintenanceType: i === 4 ? 'preventivo' : 'correctivo',
    status: status as Incident['status'], severity: severity as Incident['severity'], type, symptomText,
    floor: 'PB', element: i === 0 ? 'Control de accesos' : 'Instalaciones',
    affectedAt: day(i === 4 ? 1 : -i), createdAt: day(-i), updatedAt: day(-i),
    closedAt: i === 3 ? day(0) : null, slaDeadline: day(i === 0 ? -1 : 2), createdBy: admin.id,
  }));
  const actions: IncidentAction[] = [{ id: 'action-demo', incidentId: 'demo-3', userId: admin.id, user: admin, text: 'Se completó la revisión simulada.', visibleToExternal: false, createdAt: day(-1) }];
  const orders: WorkOrder[] = [{ id: 'order-demo', incidentId: 'demo-3', companyId: provider.id, company: provider, status: 'completada', createdAt: day(-2), closedAt: day(-1) }];
  return { admin, users, buildings, incidents, actions, orders, attachments: [] as IncidentAttachment[] };
}
