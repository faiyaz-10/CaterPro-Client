import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="container-shell grid min-h-[68vh] place-items-center py-16 text-center">
      <div className="panel max-w-md p-9">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-danger-soft text-danger">
          <ShieldAlert size={22} />
        </span>
        <p className="eyebrow mt-5 !text-danger">403 · RESTRICTED</p>
        <h1 className="display-title mt-2 text-3xl text-charcoal">Access restricted</h1>
        <p className="mt-2.5 text-xs leading-6 text-sage">
          Your account role does not have permission to open this workspace.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link href="/" className="btn-primary">
            <ArrowLeft size={14} /> Return home
          </Link>
          <Link href="/packages" className="btn-secondary">
            Browse services
          </Link>
        </div>
      </div>
    </div>
  );
}
