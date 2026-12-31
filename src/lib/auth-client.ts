import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
export const authClient = createAuthClient({
  baseURL: apiOrigin,
  plugins: [jwtClient()],
  fetchOptions: { credentials: 'include' },
});
