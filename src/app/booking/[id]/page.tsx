'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { api, formatBDT } from '@/lib/api';
import type { CateringPackage, User } from '@/types';

const EVENT_TYPES = [
  'Wedding',
  'Birthday',
  'Corporate meeting',
  'Family gathering',
  'Anniversary',
  'Outdoor event',
  'Other',
];

export default function BookingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as unknown as User | undefined;
  const [item, setItem] = useState<CateringPackage | null>(null);
  const [eventType, setEventType] = useState('Wedding');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const minDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;
    const queryGuests = new URLSearchParams(window.location.search).get('guests');
    setLoading(true);
    setLoadError('');
    setItem(null);
    setImgFailed(false);
    api<{ item: CateringPackage }>(`/packages/${params.id}`)
      .then((res) => {
        if (!active) return;
        setItem(res.item);
        if (queryGuests && Number(queryGuests) >= (res.item?.minGuests || 1)) {
          setGuestCount(queryGuests);
        }
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
        toast.error(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const estimated = item ? item.pricePerPerson * Number(guestCount || 0) : 0;
  const filledCount = [
    Boolean(eventType),
    Boolean(eventDate),
    Boolean(item && Number(guestCount) >= item.minGuests),
    location.trim().length >= 5,
  ].filter(Boolean).length;
  const progress = Math.round((filledCount / 4) * 100);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in before requesting a booking.');
      router.push(`/login?next=/booking/${params.id}`);
      return;
    }
    if (!item || Number(guestCount) < item.minGuests) {
      toast.error(`This package requires at least ${item?.minGuests || 1} guests.`);
      return;
    }
    if (!eventDate || new Date(`${eventDate}T23:59:59`) <= new Date()) {
      toast.error('Please choose a future event date.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await api<{ item: { id: string }; message: string }>('/bookings', {
        method: 'POST',
        auth: true,
        body: {
          packageId: item.id,
          eventType,
          eventDate: new Date(`${eventDate}T12:00:00`).toISOString(),
          location,
          guestCount: Number(guestCount),
          specialInstructions,
        },
      });
      toast.success(result.message);
      router.push(`/dashboard/customer/bookings/${result.item.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || isPending) {
    return (
      <div className="container-shell grid min-h-[70vh] place-items-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-emeraldbrand border-t-transparent" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container-shell grid min-h-[68vh] place-items-center py-16 text-center">
        <div className="panel max-w-md p-9">
          <p className="eyebrow">UNAVAILABLE</p>
          <h1 className="display-title mt-2 text-3xl text-charcoal">Package unavailable</h1>
          <p className="mt-2.5 text-xs leading-6 text-sage">
            {loadError || 'This catering package cannot be booked right now.'}
          </p>
          <Link href="/packages" className="btn-primary mt-6">
            Back to packages
          </Link>
        </div>
      </div>
    );
  }

  if (user && user.role !== 'customer') {
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="display-title text-3xl">Customer account required</h1>
        <p className="mt-2 text-sm text-sage">
          Only customer accounts can request catering bookings.
        </p>
        <Link href={`/dashboard/${user.role}`} className="btn-primary mt-6">
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-porcelain pb-16 pt-6">
      <div className="container-shell">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/packages/${item.id}`}
            className="inline-flex items-center gap-2 rounded-full border border-wire bg-white px-4 py-2 text-xs font-bold text-charcoal transition hover:border-nocturne"
          >
            <ArrowLeft size={13} /> Back to menu
          </Link>
          <div className="flex items-center gap-3 rounded-full border border-wire bg-white px-4 py-2">
            <span className="font-mono text-[10px] font-bold text-sage">{progress}% COMPLETE</span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-pebble">
              <div
                className="h-full rounded-full bg-emeraldbrand transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mx-auto mt-6 grid max-w-[1080px] gap-7 lg:grid-cols-[1.15fr_.85fr]">
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            onSubmit={submit}
            className="space-y-5"
          >
            <div className="panel p-6 sm:p-7">
              <p className="eyebrow">STEP 01 · OCCASION</p>
              <h1 className="display-title mt-1.5 text-3xl text-charcoal sm:text-4xl">
                Reserve your <span className="editorial-italic text-terracotta">date.</span>
              </h1>
              <div className="mt-5 flex flex-wrap gap-2">
                {EVENT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setEventType(type)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      eventType === type
                        ? 'bg-nocturne text-white shadow-xs'
                        : 'border border-wire bg-porcelain text-mossy hover:border-emeraldbrand/50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="panel p-6 sm:p-7">
              <p className="eyebrow">STEP 02 · DATE & HEADCOUNT</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="booking-event-date" className="label">Event date</label>
                  <div className="relative">
                    <CalendarDays
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sage"
                    />
                    <input
                      id="booking-event-date"
                      className="field !pl-10"
                      type="date"
                      min={minDate}
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="booking-guest-count" className="label">Number of guests</label>
                  <div className="relative">
                    <Users
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sage"
                    />
                    <input
                      id="booking-guest-count"
                      className="field !pl-10 font-mono tabular-nums"
                      type="number"
                      min={item.minGuests}
                      max="100000"
                      required
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      placeholder={`Min ${item.minGuests}`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="panel p-6 sm:p-7">
              <p className="eyebrow">STEP 03 · VENUE &amp; NOTES</p>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="booking-location" className="label">Event location / venue address</label>
                  <div className="relative">
                    <MapPin
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sage"
                    />
                    <input
                      id="booking-location"
                      className="field !pl-10"
                      required
                      minLength={5}
                      maxLength={300}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Venue name, area, city"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="booking-notes" className="label">Special instructions (optional)</label>
                  <textarea
                    id="booking-notes"
                    className="field min-h-[110px] resize-y"
                    maxLength={1200}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Dietary requests, timing preferences, access notes…"
                  />
                </div>
              </div>

              {!user && (
                <div className="mt-5 rounded-2xl border border-saffron-ring bg-saffron-soft p-3.5 text-xs font-semibold text-saffron">
                  Sign in will be required before your booking request is sent.
                </div>
              )}

              <button disabled={submitting} className="btn-primary mt-6 w-full disabled:opacity-50">
                {submitting ? 'Sending request…' : 'Send booking request'}
                <ArrowRight size={15} />
              </button>
            </div>
          </motion.form>

          {/* Boarding-Pass Style Event Summary Ticket */}
          <aside>
            <div className="panel sticky top-24 overflow-hidden">
              <div className="relative h-44 bg-nocturne">
                <img
                  src={imgFailed || !item.image ? 'https://images.unsplash.com/photo-1555244162-803834f70033?w=900' : item.image}
                  alt={item.name}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-nocturne/90 via-nocturne/20 to-transparent" />
                <div className="absolute inset-x-5 bottom-4 text-white">
                  <p className="font-mono text-[9.5px] font-bold uppercase tracking-widest text-apricot">
                    Event Ticket · {item.categoryName}
                  </p>
                  <h2 className="font-display text-2xl font-semibold">{item.name}</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="space-y-2.5 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="font-sans text-sage">Occasion</span>
                    <span className="font-sans font-bold text-charcoal">{eventType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-sage">Rate / person</span>
                    <span className="font-bold text-charcoal">
                      {formatBDT(item.pricePerPerson)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-sage">Minimum guests</span>
                    <span className="font-bold text-charcoal">{item.minGuests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-sage">Due today</span>
                    <span className="font-bold text-emeraldbrand">BDT 0</span>
                  </div>
                </div>

                <div className="ticket-divider mt-5 pt-4 flex items-baseline justify-between">
                  <span className="text-xs font-bold text-charcoal">Estimated total</span>
                  <span className="font-mono text-2xl font-bold tabular-nums text-emeraldbrand">
                    {Number(guestCount) > 0 ? formatBDT(estimated) : '—'}
                  </span>
                </div>

                <div className="mt-5 space-y-2 rounded-2xl bg-emeraldbrand-soft p-4 text-[11px] leading-5 text-emeraldbrand">
                  <p className="flex items-start gap-2 font-semibold">
                    <ShieldCheck size={14} className="mt-0.5 shrink-0" />
                    Final total is calculated securely on the CaterPro server.
                  </p>
                  <p className="flex items-start gap-2 font-semibold">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                    SSLCommerz payment opens strictly after completion.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
