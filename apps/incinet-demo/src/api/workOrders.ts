import { apiClient } from './client';
import type { WorkOrder } from '../types';

export const workOrdersApi = {
  getByIncident: async (incidentId: string) => {
    const { data } = await apiClient.get<WorkOrder[]>(`/incidents/${incidentId}/work-orders`);
    return data;
  },

  create: async (incidentId: string, payload: { companyId: string; assignedUserId?: string }) => {
    const { data } = await apiClient.post<WorkOrder>(`/incidents/${incidentId}/work-orders`, payload);
    return data;
  },

  updateStatus: async (id: string, status: string) => {
    const { data } = await apiClient.patch<WorkOrder>(`/work-orders/${id}/status`, { status });
    return data;
  },
};
