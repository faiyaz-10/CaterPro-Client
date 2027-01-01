'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock3,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Users,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { api, formatBDT } from '@/lib/api';
import type { CateringPackage } from '@/types';

const COURSE_TABS = ['All', 'Appetizer', 'Main Course', 'Side', 'Dessert', 'Beverage'] as const;
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1555244162-803834f70033?w=1100';

export default function PackageDetailsPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<CateringPackage | null>(null);
  const [manager, setManager] = useState<{
    name: string;
    businessName: string;
    businessDescription: string;
    phone: string;
    address: string;
    businessImage: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCourse, setActiveCourse] = useState<string>('All');
  const [previewGuests, setPreviewGuests] = useState<number>(50);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [managerImgFailed, setManagerImgFailed] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    setLoading(true);
    setError('');
    setItem(null);
    setManager(null);
    setBannerFailed(false);
    setManagerImgFailed(false);
    api<{ item: CateringPackage; manager: typeof manager }>(`/packages/${params.id}`)
      .then((res) => {
        if (!active) return;
        setItem(res.item);
        setManager(res.manager);
        if (res.item?.minGuests) setPreviewGuests(Math.max(res.item.minGuests, 50));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const filteredMenu = useMemo(() => {
    if (!item?.menuItems) return [];
    if (activeCourse === 'All') return item.menuItems;
    return item.menuItems.filter((dish) => dish.category === activeCourse);
  }, [item, activeCourse]);

  if (loading) {
    return (
      <div className="container-shell grid min-h-[70vh] place-items-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-emeraldbrand border-t-transparent" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container-shell grid min-h-[68vh] place-items-center py-16 text-center">
        <div className="panel max-w-md p-9">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-terracotta-soft text-terracotta">
            <UtensilsCrossed size={22} />
          </span>
          <p className="eyebrow mt-5">UNAVAILABLE</p>
          <h1 className="display-title mt-2 text-3xl text-charcoal">Package not found</h1>
          <p className="mt-2.5 text-xs leading-6 text-sage">
            {error || 'This catering package may have been removed or is not currently published.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link href="/packages" className="btn-primary">
              Browse packages
            </Link>
            <Link href="/" className="btn-secondary">
              Return home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const safeGuests = Math.max(item.minGuests, previewGuests);
  const estimatedTotal = item.pricePerPerson * safeGuests;

  return (
    <div className="min-h-[80vh] bg-porcelain pb-16 pt-6">
      <div className="container-shell">
        <Link
          href="/packages"
          className="inline-flex items-center gap-2 rounded-full border border-wire bg-white px-4 py-2 text-xs font-bold text-charcoal transition hover:border-nocturne"
        >
          <ArrowLeft size={13} /> All packages
        </Link>

        {/* Full-Width Rounded Showcase Banner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative mt-5 aspect-[2.1] min-h-[260px] overflow-hidden rounded-[30px] border border-wire bg-nocturne shadow-soft"
        >
          <img
            src={bannerFailed || !item.image ? FALLBACK_IMAGE : item.image}
            alt={item.name}
            onError={() => setBannerFailed(true)}
            className="h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-nocturne/90 via-nocturne/25 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex flex-wrap items-end justify-between gap-4 text-white sm:inset-x-9 sm:bottom-8">
            <div className="max-w-[660px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emeraldbrand px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  {item.categoryName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-mono text-[10px] font-semibold backdrop-blur">
                  <Utensils size={11} className="text-apricot" />
                  {(item.menuItems || []).length} courses included
                </span>
              </div>
              <h1 className="display-title mt-3 text-4xl text-white sm:text-5xl">
                {item.name}
              </h1>
            </div>
            <div className="rounded-2xl border border-white/15 bg-nocturne/75 px-5 py-3 backdrop-blur-md">
              <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-apricot">
                Fixed Rate
              </p>
              <p className="font-mono text-2xl font-bold tabular-nums text-white">
                {formatBDT(item.pricePerPerson)}
                <span className="ml-1 font-sans text-xs font-medium text-white/70">/ guest</span>
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.18fr_.82fr]">
          {/* LEFT: Description + Courses */}
          <div className="space-y-6">
            <div className="panel p-6 sm:p-7">
              <p className="eyebrow">OVERVIEW</p>
              <p className="mt-3 text-sm leading-7 text-mossy">{item.description}</p>
              {item.additionalInfo && (
                <div className="ticket-divider mt-5 pt-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-sage">
                    Service Notes
                  </p>
                  <p className="mt-1.5 text-xs leading-6 text-sage">{item.additionalInfo}</p>
                </div>
              )}
            </div>

            <div className="panel p-6 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">TASTING LINEUP</p>
                  <h2 className="display-title mt-1 text-3xl text-charcoal">
                    Included dishes
                  </h2>
                </div>
                <span className="text-xs text-sage">Every dish below is covered in the price</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {COURSE_TABS.map((course) => {
                  const count =
                    course === 'All'
                      ? (item.menuItems || []).length
                      : (item.menuItems || []).filter((d) => d.category === course).length;
                  if (course !== 'All' && count === 0) return null;
                  const active = activeCourse === course;
                  return (
                    <button
                      key={course}
                      type="button"
                      onClick={() => setActiveCourse(course)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'bg-nocturne text-white'
                          : 'border border-wire bg-porcelain text-mossy hover:border-emeraldbrand/50'
                      }`}
                    >
                      {course} <span className="ml-1 font-mono text-[10px] opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                {filteredMenu.map((food) => (
                  <article
                    key={food.id}
                    className="flex gap-3.5 rounded-2xl border border-wire bg-porcelain p-3.5 transition hover:border-emeraldbrand/40 hover:bg-white"
                  >
                    {food.image ? (
                      <img
                        src={food.image}
                        alt={food.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-emeraldbrand-soft text-emeraldbrand">
                        <ChefHat size={20} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-saffron">
                        {food.category}
                      </span>
                      <h3 className="mt-0.5 text-sm font-bold text-charcoal">{food.name}</h3>
                      <p className="mt-1 text-[11px] leading-4 text-sage">{food.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Perforated Reservation Pass */}
          <aside className="space-y-5">
            <div className="panel sticky top-24 overflow-hidden">
              <div className="bg-nocturne px-6 py-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-apricot">
                    Reservation Pass
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emeraldbrand/30 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                    <ShieldCheck size={11} /> ৳0 today
                  </span>
                </div>
                <p className="mt-2 font-display text-xl font-semibold">{item.name}</p>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-mossy">
                    <Users size={14} className="text-emeraldbrand" /> Preview headcount
                  </span>
                  <span className="font-mono text-[11px] text-sage">Min {item.minGuests}</span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease guests"
                    onClick={() => setPreviewGuests((g) => Math.max(item.minGuests, g - 10))}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-wire bg-porcelain text-charcoal hover:border-nocturne"
                  >
                    <Minus size={14} />
                  </button>
                  <div className="flex-1 rounded-full border border-wire bg-porcelain py-2 text-center font-mono text-sm font-bold tabular-nums text-charcoal">
                    {safeGuests} guests
                  </div>
                  <button
                    type="button"
                    aria-label="Increase guests"
                    onClick={() => setPreviewGuests((g) => g + 10)}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-wire bg-porcelain text-charcoal hover:border-nocturne"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <input
                  aria-label="Preview guest slider"
                  type="range"
                  min={item.minGuests}
                  max={Math.max(item.minGuests + 300, 400)}
                  step={5}
                  value={safeGuests}
                  onChange={(e) => setPreviewGuests(Number(e.target.value))}
                  className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-pebble accent-emeraldbrand"
                />

                <div className="ticket-divider mt-5 space-y-2 pt-5 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="font-sans text-sage">
                      {safeGuests} × {formatBDT(item.pricePerPerson)}
                    </span>
                    <span className="font-semibold text-charcoal">{formatBDT(estimatedTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-sage">Due at request</span>
                    <span className="font-bold text-emeraldbrand">BDT 0</span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm">
                    <span className="font-sans font-bold text-charcoal">Estimated total</span>
                    <span className="font-bold text-charcoal">{formatBDT(estimatedTotal)}</span>
                  </div>
                </div>

                <Link
                  href={`/booking/${item.id}?guests=${safeGuests}`}
                  className="btn-primary mt-5 w-full"
                >
                  Book This Package <ArrowRight size={14} />
                </Link>
                <p className="mt-2.5 text-center text-[11px] text-sage">
                  Pay only once your event is marked Completed.
                </p>

                <div className="ticket-divider mt-6 pt-5">
                  <p className="eyebrow">PARTNER KITCHEN</p>
                  <div className="mt-3 flex items-center gap-3">
                    {manager?.businessImage && !managerImgFailed ? (
                      <img
                        src={manager.businessImage}
                        alt={manager.businessName || manager.name}
                        onError={() => setManagerImgFailed(true)}
                        className="h-11 w-11 rounded-2xl border border-wire object-cover"
                      />
                    ) : (
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-nocturne text-apricot">
                        <ChefHat size={18} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold text-charcoal">
                        {manager?.businessName || manager?.name || 'CaterPro Partner'}
                      </p>
                      <p className="flex items-center gap-1 truncate text-[11px] text-sage">
                        <MapPin size={11} className="shrink-0 text-emeraldbrand" />
                        {manager?.address || 'Verified partner'}
                      </p>
                    </div>
                  </div>
                  {manager?.businessDescription && (
                    <p className="mt-2.5 text-xs leading-5 text-sage">
                      {manager.businessDescription}
                    </p>
                  )}
                  {manager?.phone && (
                    <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-charcoal">
                      <Phone size={12} className="text-emeraldbrand" /> {manager.phone}
                    </p>
                  )}
                </div>

                <div className="mt-4 grid gap-1.5 rounded-2xl bg-porcelain p-3.5 text-[11px] font-semibold text-mossy">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={13} className="text-emeraldbrand" /> Fixed rate verified on server
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock3 size={13} className="text-saffron" /> Manager confirms availability
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
