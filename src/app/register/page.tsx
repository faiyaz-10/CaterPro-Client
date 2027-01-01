'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import type { User } from '@/types';

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.225 1.16-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.025 21.15 7.21 24 12 24Z" />
      <path fill="#FBBC05" d="M5.02 14.01a7.2 7.2 0 0 1 0-4.02V6.85H1.01a11.98 11.98 0 0 0 0 10.3l4.01-3.14Z" />
      <path fill="#EA4335" d="M12 4.85c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.025 2.85 1.01 6.85l4.01 3.14C6 7.04 8.75 4.85 12 4.85Z" />
    </svg>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isPending && session?.user) {
      const role = (session.user as unknown as User).role;
      const safeRole = ['customer', 'manager', 'admin'].includes(role) ? role : 'customer';
      router.replace(`/dashboard/${safeRole}`);
    }
  }, [isPending, session, router]);

  async function register(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    if (name.trim().length < 2) {
      const message = 'Please enter your full name (at least 2 characters).';
      setFormError(message);
      toast.error(message);
      return;
    }
    if (password.length < 8) {
      const message = 'Use at least 8 characters for your password.';
      setFormError(message);
      toast.error(message);
      return;
    }
    if (password !== confirm) {
      const message = 'Your passwords do not match.';
      setFormError(message);
      toast.error(message);
      return;
    }
    setLoading(true);
    try {
      const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password });
      if (result.error) throw new Error(result.error.message || 'Could not create your account.');
      toast.success('Your customer account is ready. Welcome to CaterPro.');
      router.push('/dashboard/customer');
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed.';
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    if (googleLoading) return;
    setFormError('');
    setGoogleLoading(true);
    try {
      const origin = window.location.origin;
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${origin}/auth/redirect`,
        errorCallbackURL: `${origin}/login`,
      });
      if (result.error) throw new Error(result.error.message || 'Google sign-up is unavailable.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google sign-up is unavailable.';
      setFormError(message);
      toast.error(message);
      setGoogleLoading(false);
    }
  }

  return (
    <div className="sage-dots flex min-h-[calc(100vh-84px)] items-center bg-porcelain py-10">
      <div className="container-shell grid max-w-[1100px] items-stretch gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="panel flex flex-col justify-center p-7 sm:p-10"
        >
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-sage transition hover:text-emeraldbrand"
          >
            <ArrowLeft size={13} /> Back home
          </Link>

          <p className="eyebrow mt-6">CREATE ACCOUNT</p>
          <h1 className="display-title mt-2 text-4xl text-charcoal">
            Join <span className="editorial-italic text-terracotta">CaterPro.</span>
          </h1>
          <p className="mt-2 text-xs text-sage">
            Start booking verified menus in under a minute.
          </p>

          {formError && (
            <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-danger-soft px-4 py-3 text-xs font-medium text-danger">
              {formError}
            </div>
          )}

          <form onSubmit={register} className="mt-6 space-y-3.5">
            <div>
              <label htmlFor="register-name" className="label">Full name</label>
              <input
                id="register-name"
                className="field"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="register-email" className="label">Email address</label>
              <input
                id="register-email"
                className="field"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                autoComplete="email"
              />
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="register-password" className="label">Password</label>
                <div className="relative">
                  <input
                    id="register-password"
                    className="field pr-10"
                    type={show ? 'text' : 'password'}
                    minLength={8}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ chars"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    aria-label={show ? 'Hide password' : 'Show password'}
                    onClick={() => setShow(!show)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sage hover:text-charcoal"
                  >
                    {show ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="register-confirm" className="label">Confirm</label>
                <input
                  id="register-confirm"
                  className="field"
                  type={show ? 'text' : 'password'}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat"
                  autoComplete="new-password"
                />
              </div>
            </div>
            <button disabled={loading || googleLoading} className="btn-primary mt-1 w-full disabled:opacity-50">
              {loading ? 'Creating account…' : 'Create customer account'}
              <ArrowRight size={14} />
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-wire" />
            <span className="font-mono text-[10px] font-bold uppercase text-sage">or</span>
            <span className="h-px flex-1 bg-wire" />
          </div>

          <button type="button" disabled={googleLoading || loading} onClick={google} className="btn-secondary w-full disabled:opacity-60">
            <GoogleIcon /> {googleLoading ? 'Redirecting to Google…' : 'Continue with Google'}
          </button>

          <p className="mt-4 text-[11px] leading-4 text-sage">
            New accounts start with the Customer role. Manager and Admin roles are assigned by an administrator.
          </p>
          <p className="mt-4 text-center text-xs text-sage">
            Already registered?{' '}
            <Link href="/login" className="font-bold text-emeraldbrand hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="relative hidden overflow-hidden rounded-[28px] border border-wire bg-emeraldbrand text-white shadow-soft lg:block"
        >
          <img
            src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200"
            alt="Celebration dinner table"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-nocturne/95 via-emeraldbrand/50 to-transparent" />
          <div className="absolute inset-x-8 bottom-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
              <Sparkles size={12} className="text-apricot" /> Free Customer Account
            </span>
            <h2 className="display-title mt-4 text-4xl text-white">
              Plan unforgettable gatherings with{' '}
              <span className="editorial-italic text-apricot">confidence.</span>
            </h2>
            <div className="mt-5 space-y-2.5 text-xs font-semibold text-emerald-50">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-apricot" /> Upfront fixed per-guest pricing
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-apricot" /> ৳0 due at booking request time
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-apricot" /> SSLCommerz settlement after event
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
