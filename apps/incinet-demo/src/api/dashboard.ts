import { apiClient } from './client';
import type { DashboardKPIs } from '../types';

export const dashboardApi = {
  getKPIs: async (): Promise<DashboardKPIs> => {
    const { data } = await apiClient.get<DashboardKPIs>('/dashboard/kpis');
    return data;
  },
};
