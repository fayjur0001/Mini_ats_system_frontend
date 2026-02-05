// src/lib/api-client.ts
import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { store } from '@/app/store';
import { logout } from '@/features/auth/authSlice';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

const BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

export interface PaginatedParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: any;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
      paramsSerializer: (params) => {
        const searchParams = new URLSearchParams();
        
        const appendParams = (key: string, value: any) => {
          if (Array.isArray(value)) {
            value.forEach(item => searchParams.append(key, item));
          } else if (value !== null && typeof value === 'object') {
            Object.keys(value).forEach(subKey => {
              appendParams(`${key}[${subKey}]`, value[subKey]);
            });
          } else if (value !== undefined && value !== null) {
            searchParams.append(key, value as string);
          }
        };

        Object.keys(params).forEach(key => {
          appendParams(key, params[key]);
        });
        
        return searchParams.toString();
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = Cookies.get('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        const { response } = error;
        
        if (response) {
          switch (response.status) {
            case 401:
              store.dispatch(logout());
              Cookies.remove('token');
              Cookies.remove('user');
              window.location.href = '/login';
              toast.error('Session expired. Please login again.');
              break;
              
            case 403:
              toast.error('You do not have permission to perform this action');
              break;
              
            case 404:
              toast.error('Resource not found');
              break;
              
            case 500:
              toast.error('Server error. Please try again later.');
              break;
              
            default:
              if (response.data?.message) {
                toast.error(response.data.message);
              } else {
                toast.error('An error occurred. Please try again.');
              }
          }
        } else if (error.code === 'ECONNABORTED') {
          toast.error('Request timeout. Please try again.');
        } else if (error.code === 'ERR_NETWORK') {
          toast.error('Network error. Please check your connection.');
        }
        
        return Promise.reject(error);
      }
    );
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.patch(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }
}

// API endpoints
export const api = {
  auth: {
    login: (data: any) => new ApiClient().post('/auth/login', data),
    register: (data: any) => new ApiClient().post('/auth/register', data),
    getCurrentUser: () => new ApiClient().get('/auth/me'),
    updateProfile: (data: any) => new ApiClient().put('/auth/profile', data),
    changePassword: (data: any) => new ApiClient().put('/auth/change-password', data),
    logout: () => new ApiClient().post('/auth/logout'),
  },
  
  candidates: {
    getAll: (params?: PaginatedParams) => new ApiClient().get('/candidates', { params }),
    getById: (id: string) => new ApiClient().get(`/candidates/${id}`),
    import: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return new ApiClient().post('/candidates/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
    updateStatus: (id: string, data: any) => 
      new ApiClient().put(`/candidates/${id}/status`, data),
    update: (id: string, data: any) => 
      new ApiClient().put(`/candidates/${id}`, data),
    delete: (id: string) => new ApiClient().delete(`/candidates/${id}`),
    getStats: () => new ApiClient().get('/candidates/stats/status'),
    export: (filters?: any) => 
      new ApiClient().get('/candidates/export', {
        params: filters,
        responseType: 'blob',
      }),
  },
  
  interviews: {
    getAll: (params?: PaginatedParams) => new ApiClient().get('/interviews', { params }),
    getUpcoming: (days?: number) => 
      new ApiClient().get('/interviews/upcoming', { params: { days } }),
    schedule: (data: any) => new ApiClient().post('/interviews', data),
    scheduleBulk: (data: any) => new ApiClient().post('/interviews/bulk', data),
    update: (id: string, data: any) => new ApiClient().put(`/interviews/${id}`, data),
    delete: (id: string) => new ApiClient().delete(`/interviews/${id}`),
    getStats: () => new ApiClient().get('/interviews/stats'),
    exportPhones: (params?: any) => 
      new ApiClient().get('/interviews/upcoming/phones', {
        params,
        responseType: 'blob',
      }),
  },
  
  dashboard: {
    getStats: () => new ApiClient().get('/dashboard/stats'),
  },
};

export default ApiClient;