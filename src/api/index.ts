import api from './axios';
import { AuthResponse, Investment, PaginatedInvestments, PortfolioSummary } from '../types';

// Auth
export const register = (data: { name: string; email: string; password: string }) =>
  api.post<AuthResponse>('/auth/register', data).then((r) => r.data);

export const login = (data: { email: string; password: string }) =>
  api.post<AuthResponse>('/auth/login', data).then((r) => r.data);

// Investments
export const getInvestments = (params?: { page?: number; limit?: number; type?: string; search?: string }) =>
  api.get<PaginatedInvestments>('/investments', { params }).then((r) => r.data);

export const getInvestment = (id: string) =>
  api.get<Investment>(`/investments/${id}`).then((r) => r.data);

export const createInvestment = (data: Omit<Investment, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) =>
  api.post<Investment>('/investments', data).then((r) => r.data);

export const updateInvestment = (id: string, data: Partial<Investment>) =>
  api.put<Investment>(`/investments/${id}`, data).then((r) => r.data);

export const deleteInvestment = (id: string) =>
  api.delete(`/investments/${id}`);

// Portfolio
export const getPortfolioSummary = () =>
  api.get<PortfolioSummary>('/portfolio/summary').then((r) => r.data);
