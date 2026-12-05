import { apiClient as client } from './client';
import type { Incident, PaginatedResponse, IncidentCatalog, IncidentFilters, Building, User, IncidentAction, IncidentAttachment } from '../types';

function buildParams(filters: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}

export const incidentsApi = {
  list: (filters: IncidentFilters = {}): Promise<PaginatedResponse<Incident>> => {
    const params = buildParams(filters as Record<string, unknown>);
    return client.get('/incidents', { params }).then(r => r.data);
  },

  getCatalog: (): Promise<IncidentCatalog> =>
    client.get('/incidents/catalog').then(r => r.data),

  getOne: (id: string): Promise<Incident> =>
    client.get(`/incidents/${id}`).then(r => r.data),

  create: (data: {
    buildingId: string;
    type: string;
    maintenanceType?: string;
    severity?: string;
    symptomText: string;
    floor?: string;
    element?: string;
    affectedAt?: string;
    externalReference?: string;
  }): Promise<Incident> =>
    client.post('/incidents', data).then(r => r.data),

  updateStatus: (id: string, status: string): Promise<Incident> =>
    client.patch(`/incidents/${id}/status`, { status }).then(r => r.data),

  reopen: (id: string): Promise<Incident> =>
    client.patch(`/incidents/${id}/reopen`).then(r => r.data),

  updateDomain: (id: string, domain: string): Promise<Incident> =>
    client.patch(`/incidents/${id}/domain`, { domain }).then(r => r.data),

  updateSeverity: (id: string, severity: string): Promise<Incident> =>
    client.patch(`/incidents/${id}/severity`, { severity }).then(r => r.data),

  updateSymptom: (id: string, symptomText: string): Promise<Incident> =>
    client.patch(`/incidents/${id}`, { symptomText }).then(r => r.data),

  delegate: (id: string, companyId: string, notes?: string): Promise<{ message?: string }> =>
    client.post(`/incidents/${id}/delegate`, { companyId, notes }).then(r => r.data),

  validateAndClose: (id: string, rootCause: string): Promise<Incident> =>
    client.post(`/incidents/${id}/validate-and-close`, { rootCause }).then(r => r.data),

  exportExcel: async (filters: IncidentFilters = {}): Promise<void> => {
    const f = buildParams(filters as Record<string, unknown>);
    const res = await client.get('/incidents/export', {
      params: f,
      responseType: 'blob',
    });
    const blob = new Blob([res.data as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incidencias-CIS-${new Date().toISOString().slice(0,10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  exportPdf: async (id: string): Promise<void> => {
    const res = await client.get(`/incidents/${id}/export`, { responseType: 'blob' });
    const blob = new Blob([res.data as BlobPart], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incidencia-${id.slice(0,8)}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  exportExecutiveReport: async (): Promise<void> => {
    const res = await client.get('/incidents/report/executive', { responseType: 'blob' });
    const blob = new Blob([res.data as BlobPart], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `informe-ejecutivo-CIS-${new Date().toISOString().slice(0,10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};

// ==================== ADMIN ====================
export const adminApi = {
  // Edificios
  listBuildings: (): Promise<Building[]> =>
    client.get('/admin/buildings').then(r => r.data),

  createBuilding: (data: Partial<Building>): Promise<Building> =>
    client.post('/admin/buildings', data).then(r => r.data),

  updateBuilding: (id: string, data: Partial<Building>): Promise<Building> =>
    client.put(`/admin/buildings/${id}`, data).then(r => r.data),

  deleteBuilding: (id: string): Promise<void> =>
    client.delete(`/admin/buildings/${id}`).then(r => r.data),

  // Usuarios
  listUsers: (): Promise<User[]> =>
    client.get('/admin/users').then(r => r.data),

  createUser: (data: {
    name: string;
    email: string;
    password: string;
    role: string;
    companyId: string;
    buildingIds?: string[];
  }): Promise<User> =>
    client.post('/admin/users', data).then(r => r.data),

  updateUser: (id: string, data: {
    name?: string;
    email?: string;
    role?: string;
    companyId?: string;
    buildingIds?: string[];
  }): Promise<User> =>
    client.put(`/admin/users/${id}`, data).then(r => r.data),

  deleteUser: (id: string): Promise<void> =>
    client.delete(`/admin/users/${id}`).then(r => r.data),

  // Contraseñas (admin puede resetear la de cualquier usuario)
  resetUserPassword: (userId: string, newPassword: string): Promise<{ message: string }> =>
    client.post(`/auth/users/${userId}/reset-password`, { newPassword }).then(r => r.data),

  // Cambiar propia contraseña (cualquier usuario)
  changePassword: (currentPassword: string, newPassword: string): Promise<{ message: string }> =>
    client.post('/auth/change-password', { currentPassword, newPassword }).then(r => r.data),
};


// Additional methods used by IncidentDetailDrawer
export const incidentActionsApi = {
  getActions: (id: string): Promise<IncidentAction[]> =>
    client.get(`/incidents/${id}/actions`).then(r => r.data),
  addAction: (id: string, text: string): Promise<IncidentAction> =>
    client.post(`/incidents/${id}/actions`, { text }).then(r => r.data),
};

export const incidentAttachmentsApi = {
  getAttachments: (id: string): Promise<IncidentAttachment[]> =>
    client.get(`/incidents/${id}/attachments`).then(r => r.data),
  uploadAttachment: (id: string, file: File): Promise<IncidentAttachment> => {
    const form = new FormData();
    form.append('file', file);
    return client.post(`/incidents/${id}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },
};





