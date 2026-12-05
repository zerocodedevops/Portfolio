import { apiClient } from './client';
import type { AuthResponse, LoginCredentials } from '../types';

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  profile: async () => {
    const { data } = await apiClient.get('/auth/profile');
    return data;
  },
};
