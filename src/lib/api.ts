import { authApiOrigin, authClient } from './auth-client';

function normalizeApiUrl(value: string | undefined): string {
  const configured = value?.trim();
  if (!configured) {
    if (process.env.NODE_ENV === 'production') {
      return '';
    }
    return 'http://localhost:5000/api';
  }

  const withProtocol = /^https?:\/\//i.test(configured) ? configured : `https://${configured}`;
  const base = withProtocol.replace(/\/+$/, '');
  return /\/api$/i.test(base) ? base : `${base}/api`;
}

const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);
type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown; auth?: boolean };

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_URL) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured for this deployment.');
  }
  const { auth = false, body, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);
  if (body !== undefined) requestHeaders.set('Content-Type', 'application/json');
  if (auth) {
    let jwt = '';
    const tokenClient = authClient as typeof authClient & {
      token?: () => Promise<{ data?: { token?: string }; error?: unknown }>;
    };
    if (typeof tokenClient.token === 'function') {
      const { data, error } = await tokenClient.token();
      if (!error) jwt = data?.token || '';
    }

    if (!jwt) {
      if (!authApiOrigin) throw new Error('Authentication API is not configured for this deployment.');
      const tokenResponse = await fetch(`${authApiOrigin}/api/auth/token`, {
        credentials: 'include',
        cache: 'no-store',
        headers: requestHeaders,
      }).catch(() => null);
      if (!tokenResponse?.ok) throw new Error('Your session is not ready. Please sign in again.');
      const tokenPayload = await tokenResponse.json().catch(() => ({})) as { token?: string };
      jwt = tokenPayload.token || '';
    }
    if (!jwt) throw new Error('Your session is not ready. Please sign in again.');
    requestHeaders.set('Authorization', `Bearer ${jwt}`);
  }
  let response: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      ...rest, headers: requestHeaders, body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include', cache: 'no-store', signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('CaterPro did not respond within 30 seconds. Please try again.');
    }
    throw new Error(`Unable to reach CaterPro at ${API_URL}. Check the API URL, backend status, and CORS configuration.`);
  } finally {
    clearTimeout(timeout);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
  return payload as T;
}

export const formatBDT = (value: number) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(value || 0);
export const formatDate = (value: string) => new Intl.DateTimeFormat('en-BD', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
export const statusLabel = (value: string) => value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
