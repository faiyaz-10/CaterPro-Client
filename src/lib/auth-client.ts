import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const apiOrigin = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, '').replace(/\/api$/i, '')
  : process.env.NODE_ENV === 'production'
    ? ''
    : 'http://localhost:5000';
export const authClient = createAuthClient({
  baseURL: apiOrigin,
  plugins: [jwtClient()],
  fetchOptions: { credentials: 'include' },
});

export const authApiOrigin = apiOrigin;
