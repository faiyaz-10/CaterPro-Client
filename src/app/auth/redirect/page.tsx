'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { api } from '@/lib/api';
import type { User } from '@/types';

export default function AuthRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace('/login?error=session_missing');
      return;
    }
    let active = true;
    api<{ user: User }>('/users/me', { auth: true })
      .then(({ user }) => {
        if (!active) return;
        const role = ['customer', 'manager', 'admin'].includes(user.role) ? user.role : 'customer';
        router.replace(`/dashboard/${role}`);
        router.refresh();
      })
      .catch(() => {
        if (!active) return;
        toast.error('Your session could not be verified. Please sign in again.');
        router.replace('/login?error=session_verification_failed');
      });
    return () => {
      active = false;
    };
  }, [isPending, session, router]);

  return (
    <div className="container-shell grid min-h-[70vh] place-items-center py-16" role="status" aria-live="polite">
      <div className="panel max-w-sm p-8 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-emeraldbrand border-t-transparent" />
        <h1 className="mt-4 font-display text-xl font-semibold text-charcoal">Opening workspace…</h1>
        <p className="mt-1 text-xs text-sage">Verifying your session and routing to your dashboard.</p>
      </div>
    </div>
  );
}
