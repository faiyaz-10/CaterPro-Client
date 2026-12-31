import { authClient } from './auth-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown; auth?: boolean };

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, body, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);
  if (body !== undefined) requestHeaders.set('Content-Type', 'application/json');
  if (auth) {
    const { data, error } = await authClient.token();
    if (error || !data?.token) throw new Error('Your session is not ready. Please sign in again.');
    requestHeaders.set('Authorization', `Bearer ${data.token}`);
  }
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      ...rest, headers: requestHeaders, body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include', cache: 'no-store',
    });
  } catch {
    throw new Error('Unable to reach CaterPro. Check your connection and API configuration.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
  return payload as T;
}

export const formatBDT = (value: number) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(value || 0);
export const formatDate = (value: string) => new Intl.DateTimeFormat('en-BD', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
export const statusLabel = (value: string) => value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
