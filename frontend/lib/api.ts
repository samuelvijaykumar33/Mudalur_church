import axios from 'axios';
import { API_BASE_URL } from './apiConfig';

export { API_BASE_URL };

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  // Never let a request hang forever (e.g. a sleeping free-tier backend or a dropped connection).
  timeout: 60000,
});

/** Turns any axios/network failure into a short, human-readable message. */
export function describeApiError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = err as {
    code?: string;
    message?: string;
    response?: { status?: number; data?: { error?: string; message?: string } };
  };
  const serverMessage = e?.response?.data?.error || e?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (e?.code === 'ECONNABORTED' || /timeout/i.test(e?.message || '')) {
    return 'The server took too long to respond. It may be waking up — please try again in a moment.';
  }
  if (!e?.response) {
    return 'Cannot reach the server. Check your internet connection and try again.';
  }
  if (e.response.status && e.response.status >= 500) {
    return 'The server had a problem. Please try again shortly.';
  }
  return fallback;
}

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('csim_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const churchId = localStorage.getItem('admin_active_church_id');
    if (churchId) {
      config.headers['X-Church-Id'] = churchId;
    }
  }
  return config;
});
