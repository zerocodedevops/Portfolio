import axios, { AxiosError, type AxiosAdapter } from 'axios';
import { company, createDemoData, demoEmail, demoPassword, provider } from '../demo/seed';
import type { Building, DashboardKPIs, Incident, IncidentFilters, User, WorkOrder } from '../types';
import { incidentPdf, incidentWorkbook } from '../demo/exports';

let state = createDemoData();
let urls: string[] = [];
let nextCode = state.incidents.length + 1;
let password = demoPassword;
const now = () => new Date().toISOString();
const companies = [company, provider];

export const demoEvents = new EventTarget();

export function resetDemo() {
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls = [];
  state = createDemoData();
  nextCode = state.incidents.length + 1;
  password = demoPassword;
}

export function demoLogin() {
  return { access_token: 'incinet-demo-session', user: structuredClone(state.admin) };
}

function incidentView(incident: Incident): Incident {
  return {
    ...incident,
    building: state.buildings.find((b) => b.id === incident.buildingId),
    creator: state.users.find((u) => u.id === incident.createdBy),
    actions: state.actions.filter((a) => a.incidentId === incident.id),
    workOrders: state.orders.filter((order) => order.incidentId === incident.id),
  };
}

function filtered(p: IncidentFilters) {
  const search = p.search?.toLocaleLowerCase().trim();
  const matches = state.incidents.map(incidentView).filter((i) =>
    (!p.types?.length || p.types.includes(i.type)) &&
    (!p.type || i.type === p.type) &&
    (!p.statuses?.length || p.statuses.includes(i.status)) &&
    (!p.severities?.length || p.severities.includes(i.severity)) &&
    (!p.maintenanceTypes?.length || p.maintenanceTypes.includes(i.maintenanceType)) &&
    (!p.domain || p.domain === i.domain) &&
    (!p.province || p.province === i.building?.region) &&
    (!p.buildingId || p.buildingId === i.buildingId) &&
    (!p.startDate || i.affectedAt.slice(0, 10) >= p.startDate.slice(0, 10)) &&
    (!p.endDate || i.affectedAt.slice(0, 10) <= p.endDate.slice(0, 10)) &&
    (!p.updatedStartDate || i.updatedAt.slice(0, 10) >= p.updatedStartDate.slice(0, 10)) &&
    (!p.updatedEndDate || i.updatedAt.slice(0, 10) <= p.updatedEndDate.slice(0, 10)) &&
    (!p.timeExceeded || p.timeExceeded === 'false' || breach(i)) &&
    (!search || [i.code, i.symptomText, i.building?.name, i.element, i.externalReference].some((value) => value?.toLocaleLowerCase().includes(search)))
  );
  const field = (p.orderBy || 'createdAt') as keyof Incident;
  return matches.sort((a, b) => String(a[field] ?? '').localeCompare(String(b[field] ?? '')) * (p.orderDirection === 'asc' ? 1 : -1));
}

function breach(i: Incident) {
  return i.status !== 'cerrada' && !!i.slaDeadline && i.slaDeadline < now();
}

function kpis(): DashboardKPIs {
  const all = state.incidents;
  const count = (status: Incident['status']) => all.filter((i) => i.status === status).length;
  const preventive = all.filter((i) => i.maintenanceType === 'preventivo');
  const completed = preventive.filter((i) => i.status === 'cerrada').length;
  const group = <K extends 'status' | 'severity' | 'domain'>(key: K) =>
    [...new Set(all.map((i) => i[key]))].map((value) => ({ [key]: value, count: all.filter((i) => i[key] === value).length })) as ({ [P in K]: Incident[K] } & { count: number })[];
  return {
    openIncidents: all.length - count('cerrada'), closedToday: all.filter((i) => i.closedAt?.slice(0, 10) === now().slice(0, 10)).length,
    slaBreached: all.filter(breach).length, totalActive: count('activa'), totalClosed: count('cerrada'),
    totalPending: count('pendiente_validacion'), slaBreaches: all.filter(breach).length,
    criticalActive: all.filter((i) => i.severity === 'critica' && i.status === 'activa').length,
    byStatus: group('status'), bySeverity: group('severity'), byDomain: group('domain'),
    byBuilding: state.buildings.map((b) => ({ buildingId: b.id, name: b.name, count: all.filter((i) => i.buildingId === b.id).length })),
    recentIncidents: filtered({ limit: 6 }).slice(0, 6),
    preventiveStats: { total: preventive.length, pending: preventive.length - completed, completed, complianceRate: preventive.length ? Math.round(100 * completed / preventive.length) : 0 },
  };
}

function find<T extends { id: string }>(items: T[], id: string) {
  const item = items.find((value) => value.id === id);
  if (!item) throw new DemoError(404, 'Registro demo no encontrado');
  return item;
}

class DemoError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const adapter: AxiosAdapter = async (config) => {
  const method = config.method || 'get';
  const [resource, id, action] = (config.url || '').split('/').filter(Boolean);
  const fields = typeof config.data === 'string' ? JSON.parse(config.data) : (config.data ?? {});
  const p: IncidentFilters = config.params ?? {};
  const session = state;
  const request = async () => {
    if (resource === 'auth') {
      if (id === 'login') {
        if (![demoEmail, 'admin'].includes(fields.email) || fields.password !== password) {
          throw new DemoError(401, 'Usa las credenciales de demostración');
        }
        return demoLogin();
      }
      if (id === 'profile') return state.admin;
      if (id === 'change-password') {
        if (fields.currentPassword !== password) throw new DemoError(400, 'La contraseña demo actual no coincide');
        password = fields.newPassword;
        return { message: 'Contraseña demo actualizada durante la sesión' };
      }
      if (id === 'users' && config.url?.endsWith('/reset-password')) {
        find(state.users, action);
        if (action === state.admin.id) password = fields.newPassword;
        return { message: 'Contraseña demo restablecida' };
      }
    }
    if (resource === 'dashboard' && id === 'kpis') return kpis();
    if (resource === 'work-orders') {
      if (method === 'get') return state.orders;
      if (action === 'status') {
        const order = find(state.orders, id);
        return Object.assign(order, { status: fields.status, closedAt: fields.status === 'completada' ? now() : null });
      }
    }
    if (resource === 'admin' && (id === 'buildings' || id === 'users')) {
      const isBuilding = id === 'buildings';
      const items: (Building | User)[] = isBuilding ? state.buildings : state.users;
      if (method === 'get') return items.map((item) => isBuilding ? { ...item, _count: { incidents: state.incidents.filter((i) => i.buildingId === item.id).length, userBuildings: state.users.filter((u) => u.userBuildings?.some(({ building }) => building.id === item.id)).length } } : item);
      const { password: _hidden, buildingIds, ...details } = fields;
      const changes = isBuilding ? details : {
        ...details,
        ...(details.companyId ? { company: companies.find((c) => c.id === details.companyId) } : {}),
        ...(buildingIds ? { userBuildings: state.buildings.filter((b) => buildingIds.includes(b.id)).map((building) => ({ building })) } : {}),
      };
      if (method === 'post') {
        const record = { ...(isBuilding ? { floors: [] } : {}), ...changes, id: crypto.randomUUID(), createdAt: now() };
        items.push(record);
        return record;
      }
      const record = find(items, action);
      if (method === 'put') return Object.assign(record, changes);
      if (method === 'delete') {
        if (record.id === state.admin.id) throw new DemoError(409, 'El administrador de la sesión no se puede eliminar');
        if (isBuilding && state.incidents.some((i) => i.buildingId === record.id)) throw new DemoError(409, 'El edificio tiene incidencias asociadas');
        items.splice(items.indexOf(record), 1);
        return null;
      }
    }
    if (resource === 'incidents') {
      if (id === 'catalog') {
        const provinces = [...new Set(state.buildings.map((b) => b.region ?? 'Sin zona'))].map((name) => ({
          name, buildings: state.buildings.filter((b) => (b.region ?? 'Sin zona') === name),
        }));
        return { provinces, floors: [...new Set(state.buildings.flatMap((b) => b.floors))], elements: ['Control de accesos', 'Climatización', 'Instalaciones', 'Iluminación', 'Cuadro eléctrico'], companies };
      }
      if (id === 'export') return incidentWorkbook(filtered(p));
      if (id === 'report' && action === 'executive') return incidentPdf('Resumen de incidencias (demo)', filtered({}));
      if (!id && method === 'get') {
        const all = filtered(p);
        const page = Math.max(1, Number(p.page) || 1);
        const limit = Math.max(1, Number(p.limit) || 25);
        return { data: all.slice((page - 1) * limit, page * limit), total: all.length, page, limit, totalPages: Math.ceil(all.length / limit) };
      }
      if (!id && method === 'post') {
        find(state.buildings, fields.buildingId);
        const incident: Incident = {
          domain: 'cis', maintenanceType: 'correctivo', severity: 'media', affectedAt: now(), ...fields,
          id: crypto.randomUUID(), code: 'DEMO-' + nextCode++, status: 'activa',
          createdAt: now(), updatedAt: now(), createdBy: state.admin.id,
        };
        incident.affectedAt ||= now();
        incident.slaDeadline = new Date(Date.now() + 86_400_000).toISOString();
        state.incidents.push(incident);
        return incidentView(incident);
      }
      const incident = find(state.incidents, id);
      if (action === 'export') return incidentPdf('Ficha de incidencia (demo)', [incidentView(incident)]);
      if (action === 'actions') {
        if (method === 'get') return state.actions.filter((item) => item.incidentId === id);
        const item = { id: crypto.randomUUID(), incidentId: id, userId: state.admin.id, user: state.admin, text: fields.text, visibleToExternal: false, createdAt: now() };
        state.actions.push(item);
        return item;
      }
      if (action === 'attachments') {
        if (method === 'get') return state.attachments.filter((item) => item.incidentId === id);
        const file = (config.data as FormData).get('file');
        if (!(file instanceof File)) throw new DemoError(400, 'Selecciona un archivo');
        const url = URL.createObjectURL(new Blob([file], { type: 'application/octet-stream' }));
        urls.push(url);
        const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
        const item = { id: crypto.randomUUID(), incidentId: id, filename: file.name, sizeBytes: file.size, mimeType: file.type, url, sha256: Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join(''), createdAt: now() };
        if (state !== session) {
          URL.revokeObjectURL(url);
          throw new DemoError(409, 'La sesión demo ha terminado');
        }
        state.attachments.push(item);
        return item;
      }
      if (action === 'work-orders' || action === 'delegate') {
        if (method === 'get') return state.orders.filter((order) => order.incidentId === id);
        const order: WorkOrder = {
          id: crypto.randomUUID(), incidentId: id, companyId: fields.companyId,
          company: companies.find((c) => c.id === fields.companyId),
          assignedUserId: fields.assignedUserId, notes: fields.notes, status: 'asignada', createdAt: now(),
        };
        state.orders.push(order);
        return action === 'delegate' ? { message: 'Orden de trabajo simulada' } : order;
      }
      if (method === 'get') return incidentView(incident);
      if (action === 'reopen') Object.assign(incident, { status: 'activa', closedAt: null });
      else if (action === 'validate-and-close') Object.assign(incident, { status: 'cerrada', rootCause: fields.rootCause, closedAt: now() });
      else if (action === 'status') Object.assign(incident, { status: fields.status, closedAt: fields.status === 'cerrada' ? now() : null });
      else if (action === 'domain') incident.domain = fields.domain;
      else if (action === 'severity') incident.severity = fields.severity;
      else if (!action && method === 'patch') incident.symptomText = fields.symptomText;
      else throw new DemoError(404, 'Operación demo no disponible');
      incident.updatedAt = now();
      return incidentView(incident);
    }
    throw new DemoError(404, 'Operación demo no disponible');
  };
  try {
    const data = await request();
    if (method !== 'get') demoEvents.dispatchEvent(new CustomEvent('changed', { detail: { resource, id, action, method, data } }));
    return { data: structuredClone(data), status: 200, statusText: 'OK', headers: {}, config };
  } catch (error) {
    if (!(error instanceof DemoError)) throw error;
    throw new AxiosError(error.message, undefined, config, undefined, {
      status: error.status, statusText: error.message, data: { message: error.message }, headers: {}, config,
    });
  }
};

export const apiClient = axios.create({ adapter });
