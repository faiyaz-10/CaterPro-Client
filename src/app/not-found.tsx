import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-shell grid min-h-[68vh] place-items-center py-16 text-center">
      <div className="panel max-w-md p-9">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emeraldbrand-soft text-emeraldbrand">
          <Compass size={22} />
        </span>
        <p className="eyebrow mt-5">404 · NOT FOUND</p>
        <h1 className="display-title mt-2 text-4xl text-charcoal">
          This table <span className="editorial-accent text-emeraldbrand">isn’t set.</span>
        </h1>
        <p className="mt-2.5 text-xs leading-6 text-sage">
          The page you’re looking for may have moved or no longer exists.
        </p>
        <Link href="/" className="btn-primary mt-6">
          <ArrowLeft size={14} /> Return home
        </Link>
      </div>
    </div>
  );
}
