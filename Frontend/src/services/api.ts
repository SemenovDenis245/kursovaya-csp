/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id: number) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.patch(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};

export const workoutsApi = {
  getAll: () => api.get('/workouts'),
  getById: (id: number) => api.get(`/workouts/${id}`),
  create: (data: any) => api.post('/workouts', data),
  update: (id: number, data: any) => api.patch(`/workouts/${id}`, data),
  delete: (id: number) => api.delete(`/workouts/${id}`),
};

export const exercisesApi = {
  getAll: () => api.get('/exercises'),
};

export default api;