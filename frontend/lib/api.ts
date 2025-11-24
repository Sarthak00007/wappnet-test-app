import axios from 'axios';
import { LoginResponse, RegisterResponse, Task, User } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies in requests
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear any cached queries and redirect to login
      if (typeof window !== 'undefined') {
        // Clear all queries to prevent refetch loops
        const queryClient = (window as any).__REACT_QUERY_CLIENT__;
        if (queryClient) {
          queryClient.clear();
        }
        // Only redirect if not already on login page
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login';
        }
      }
    }
    // Ignore 429 (Too Many Requests) errors - log warning but don't throw
    // React Query will handle it with retry: false configuration
    if (error.response?.status === 429) {
      console.warn('Rate limit exceeded (429). Request ignored.');
      // Return a rejected promise but React Query won't retry due to retry: false config
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  register: async (
    email: string,
    password: string,
    name: string,
  ): Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>('/auth/register', {
      email,
      password,
      name,
    });
    return response.data;
  },
};

export const tasksApi = {
  getAll: async (): Promise<Task[]> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    const response = await fetch('/api/tasks', {
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error: any = new Error('Failed to fetch tasks');
      error.response = { status: response.status };
      throw error;
    }
    
    return response.json();
  },

  getOne: async (id: string): Promise<Task> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    const response = await fetch(`/api/tasks/${id}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error: any = new Error('Failed to fetch task');
      error.response = { status: response.status };
      throw error;
    }
    
    return response.json();
  },

  create: async (title: string, description?: string): Promise<Task> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ title, description }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.error || 'Failed to create task');
      error.response = { status: response.status };
      throw error;
    }
    
    return response.json();
  },

  update: async (
    id: string,
    data: { title?: string; description?: string; completed?: boolean; status?: string },
  ): Promise<Task> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    const response = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.error || 'Failed to update task');
      error.response = { status: response.status };
      throw error;
    }
    
    return response.json();
  },

  delete: async (id: string): Promise<void> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    // This performs soft delete
    const response = await fetch(`/api/tasks/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.error || 'Failed to delete task');
      error.response = { status: response.status };
      throw error;
    }
  },

  permanentDelete: async (id: string): Promise<void> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    // This performs hard delete (permanent)
    const response = await fetch(`/api/tasks/${id}/permanent`, {
      method: 'DELETE',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.error || 'Failed to permanently delete task');
      error.response = { status: response.status };
      throw error;
    }
  },
};

export const usersApi = {
  getProfile: async (): Promise<User> => {
    // Use Next.js API route which handles httpOnly cookies server-side
    // This route reads the token from cookies and adds Authorization header
    const response = await fetch('/api/user', {
      credentials: 'include',
    });
    
    if (!response.ok) {
      // Create error object similar to axios error structure for consistency
      const error: any = new Error('Failed to fetch user profile');
      error.response = { status: response.status };
      throw error;
    }
    
    const data = await response.json();
    return data.user;
  },
};

export default api;

