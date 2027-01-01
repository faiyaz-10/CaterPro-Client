import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

function normalizeAuthOrigin(value: string | undefined): string {
  const configured = value?.trim();
  if (!configured) {
    return process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000';
  }
  const withProtocol = /^https?:\/\//i.test(configured) ? configured : `https://${configured}`;
  return withProtocol.replace(/\/+$/, '').replace(/\/api$/i, '');
}

const apiOrigin = normalizeAuthOrigin(process.env.NEXT_PUBLIC_API_URL);
export const authClient = createAuthClient({
  baseURL: apiOrigin,
  plugins: [jwtClient()],
  fetchOptions: { credentials: 'include' },
});

export const authApiOrigin = apiOrigin;
