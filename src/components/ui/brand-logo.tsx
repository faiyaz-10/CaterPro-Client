import Link from 'next/link';

export function BrandLogo({
  dark = false,
  compact = false,
  href = '/',
  onClick,
}: {
  dark?: boolean;
  compact?: boolean;
  href?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} className="group inline-flex shrink-0 items-center gap-2.5">
      <span
        className={`relative grid h-9 w-9 place-items-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${
          dark
            ? 'border-white/15 bg-white/10 text-ivory'
            : 'border-forest/10 bg-forest text-ivory shadow-xs'
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4.5 14.5C4.5 10.3579 7.85786 7 12 7C16.1421 7 19.5 10.3579 19.5 14.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path d="M3 17.5H21" stroke="#E3A78B" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="12" cy="4.2" r="1.5" fill="#B85D3B" />
        </svg>
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-[23px] font-bold tracking-[-0.02em] ${
            dark ? 'text-ivory' : 'text-charcoal'
          }`}
        >
          Cater<span className={dark ? 'text-apricot' : 'text-terracotta'}>Pro</span>
        </span>
        {!compact && (
          <span
            className={`mt-0.5 block text-[8.5px] font-bold uppercase tracking-[0.22em] ${
              dark ? 'text-leaf/70' : 'text-mutedcopy'
            }`}
          >
            Hospitality & Events
          </span>
        )}
      </span>
    </Link>
  );
}
