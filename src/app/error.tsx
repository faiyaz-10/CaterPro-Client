'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (error.digest) console.error('CaterPro route error:', error.digest);
  }, [error]);

  return (
    <div className="container-shell grid min-h-[68vh] place-items-center py-16 text-center">
      <div className="panel max-w-md p-9">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-danger-soft text-danger">
          <AlertCircle size={22} />
        </span>
        <p className="eyebrow mt-5 !text-danger">INTERRUPTION</p>
        <h1 className="display-title mt-2 text-3xl text-charcoal">Something went wrong</h1>
        <p className="mt-2.5 text-xs leading-6 text-sage">
          We couldn’t finish loading this page. Your account and bookings remain unchanged.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button onClick={() => reset()} className="btn-primary">
            <RefreshCw size={14} /> Retry
          </button>
          <Link href="/" className="btn-secondary">
            <ArrowLeft size={14} /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
