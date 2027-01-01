'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Users, Utensils } from 'lucide-react';
import type { CateringPackage } from '@/types';
import { formatBDT } from '@/lib/api';

const FALLBACK_PACKAGE_IMAGE = 'https://images.unsplash.com/photo-1555244162-803834f70033?w=900';

export function PackageCard({ item, index = 0 }: { item: CateringPackage; index?: number }) {
  const dishCount = Array.isArray(item.menuItems) ? item.menuItems.length : 0;
  const [imgSrc, setImgSrc] = useState(item.image || FALLBACK_PACKAGE_IMAGE);

  useEffect(() => {
    setImgSrc(item.image || FALLBACK_PACKAGE_IMAGE);
  }, [item.image]);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutralwarm bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-forest/35 hover:shadow-soft">
      <Link
        href={`/packages/${item.id}`}
        className="relative block aspect-[1.46] overflow-hidden bg-linen"
      >
        <img
          src={imgSrc}
          alt={item.name}
          onError={() => {
            if (imgSrc !== FALLBACK_PACKAGE_IMAGE) setImgSrc(FALLBACK_PACKAGE_IMAGE);
          }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading={index > 2 ? 'lazy' : 'eager'}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/60 via-transparent to-transparent" />
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-forest shadow-xs">
            {item.categoryName}
          </span>
          {dishCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-ivory">
              <Utensils size={10} className="text-apricot" />
              {dishCount}
            </span>
          )}
        </div>
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-apricot">
              Price per person
            </p>
            <p className="font-mono text-lg font-bold tabular-nums leading-tight">
              {formatBDT(item.pricePerPerson)}
            </p>
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-forest transition duration-300 group-hover:bg-terracotta group-hover:text-white">
            <ArrowUpRight size={16} />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/packages/${item.id}`}>
          <h3 className="font-display text-[26px] font-semibold leading-tight text-charcoal transition-colors group-hover:text-forest">
            {item.name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 flex-1 text-[12.5px] leading-5 text-slatecopy">
          {item.description}
        </p>

        <div className="ticket-divider mt-4 flex items-center justify-between pt-3.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sagebg px-3 py-1 text-[11px] font-semibold text-forest">
            <Users size={12} />
            Min {item.minGuests} guests
          </span>
          <Link
            href={`/packages/${item.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-terracotta transition hover:text-forest"
          >
            View Details <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
