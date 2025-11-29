import axios from 'axios';
import type { Device, Event, WhitelistEntry, ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const deviceApi = {
  getAll: async () => {
    const { data } = await api.get<ApiResponse<Device[]>>('/devices');
    return data.data || [];
  },

  getPending: async () => {
    const { data } = await api.get<ApiResponse<Device[]>>('/devices/pending');
    return data.data || [];
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Device>>(`/devices/${id}`);
    return data.data;
  },

  approve: async (id: string, approvedBy: string) => {
    const { data } = await api.post<ApiResponse<void>>(`/devices/approve/${id}`, {
      approvedBy,
    });
    return data;
  },

  reject: async (id: string, rejectedBy: string) => {
    const { data } = await api.post<ApiResponse<void>>(`/devices/reject/${id}`, {
      rejectedBy,
    });
    return data;
  },
};

export const eventApi = {
  getAll: async (limit = 100) => {
    const { data } = await api.get<ApiResponse<Event[]>>('/events', {
      params: { limit },
    });
    return data.data || [];
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Event>>(`/events/${id}`);
    return data.data;
  },

  getByDevice: async (deviceId: string) => {
    const { data } = await api.get<ApiResponse<Event[]>>(`/events/device/${deviceId}`);
    return data.data || [];
  },
};

export const whitelistApi = {
  getAll: async () => {
    const { data } = await api.get<ApiResponse<WhitelistEntry[]>>('/whitelist');
    return data.data || [];
  },

  add: async (entry: Omit<WhitelistEntry, '_id' | 'addedAt'>) => {
    const { data } = await api.post<ApiResponse<WhitelistEntry>>('/whitelist', entry);
    return data.data;
  },

  remove: async (id: string) => {
    const { data } = await api.delete<ApiResponse<void>>(`/whitelist/${id}`);
    return data;
  },
};

export default api;
