'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  CreditCard,
  Layers,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { PackageCard } from '@/components/package-card';
import { FloatBadge, Reveal, StaggerGrid, StaggerItem } from '@/components/ui/motion-primitives';
import { api, formatBDT } from '@/lib/api';
import type { CateringPackage, Category } from '@/types';

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Explore catering packages',
    text: 'Compare fixed-price menus, dish lists, and guest minimums from verified caterers.',
    icon: Search,
  },
  {
    num: '02',
    title: 'Submit your event requirements',
    text: 'Share your date, venue address, guest count, and dietary instructions.',
    icon: CalendarCheck,
  },
  {
    num: '03',
    title: 'Receive booking confirmation',
    text: 'Your chosen catering manager reviews availability and confirms your schedule.',
    icon: BadgeCheck,
  },
  {
    num: '04',
    title: 'Enjoy your event',
    text: 'Track preparation and service milestones live while our partner runs the table.',
    icon: Sparkles,
  },
  {
    num: '05',
    title: 'Pay after service completion',
    text: 'Complete one secure online payment only once your event is marked finished.',
    icon: CreditCard,
  },
];

const WHY_POINTS = [
  {
    icon: BadgeCheck,
    title: 'Verified Catering Partners',
    text: 'Clear business profiles, direct partner communication, and admin-oversight integrity.',
  },
  {
    icon: Layers,
    title: 'Flexible Catering Packages',
    text: 'Curated options for weddings, executive lunches, birthdays, outdoor events, and family dinners.',
  },
  {
    icon: Wallet,
    title: 'Transparent Pricing',
    text: 'Fixed per-person BDT rates calculated securely on the server with zero surprise quotes.',
  },
  {
    icon: CalendarCheck,
    title: 'Easy Booking Management',
    text: 'Role-specific dashboards keep requests, progress timelines, and notifications organized.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Online Payments',
    text: 'SSLCommerz checkout opens exclusively after your catering service is completed.',
  },
];

const DEFAULT_CATEGORIES = [
  {
    name: 'Wedding Catering',
    description: 'Grand reception spreads crafted for unforgettable celebrations.',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900',
  },
  {
    name: 'Corporate Catering',
    description: 'Reliable executive luncheons, summits, and team gatherings.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900',
  },
  {
    name: 'Birthday Catering',
    description: 'Festive menus tailored for milestone birthdays of any size.',
    image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=900',
  },
  {
    name: 'Outdoor Catering',
    description: 'Garden receptions, lawn banquets, and open-air feasts.',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=900',
  },
  {
    name: 'Family Event Catering',
    description: 'Warm, generous dishes designed for sharing around one table.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=900',
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<
    { id: string; customerName: string; packageName: string; rating: number; comment: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const packageResult = await api<{ items: CateringPackage[] }>('/packages/featured');
      setFeatured(packageResult.items || []);

      const [categoryResult, reviewResult] = await Promise.allSettled([
        api<{ items: Category[] }>('/categories'),
        api<{
          items: { id: string; customerName: string; packageName: string; rating: number; comment: string }[];
        }>('/reviews/featured'),
      ]);

      setCategories(categoryResult.status === 'fulfilled' ? categoryResult.value.items || [] : []);
      setReviews(reviewResult.status === 'fulfilled' ? reviewResult.value.items || [] : []);
    } catch (err) {
      setFeatured([]);
      setCategories([]);
      setError(err instanceof Error ? err.message : 'Unable to load featured catering services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  const categoryCards = DEFAULT_CATEGORIES.map((fallback) => {
    const match = categories.find(
      (cat) => cat.name.toLowerCase().includes(fallback.name.split(' ')[0].toLowerCase())
    );
    return match
      ? { id: match.id, name: match.name, description: match.description, image: match.image || fallback.image }
      : { id: '', name: fallback.name, description: fallback.description, image: fallback.image };
  });

  const leadPackage = featured[0];
  const restFeatured = featured.slice(1, 4);

  return (
    <div className="bg-ivory">
      {/* A. EDITORIAL HOSPITALITY HERO */}
      <section className="relative isolate overflow-hidden bg-forest text-ivory">
        <div aria-hidden="true" className="editorial-grid absolute inset-0 -z-10 opacity-70" />
        <div className="container-shell grid min-h-[640px] items-center gap-12 py-14 lg:grid-cols-[1.08fr_.92fr] lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[640px]"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-leaf">
              <span className="h-1.5 w-1.5 rounded-full bg-apricot" />
              Curated Catering Marketplace
            </div>

            <h1 className="display-title mt-6 text-[clamp(48px,6.8vw,84px)] text-white">
              Hospitality made{' '}
              <span className="editorial-italic text-apricot">effortless,</span> from menu to final toast.
            </h1>

            <p className="mt-6 max-w-[510px] text-[15px] leading-7 text-ivory/75">
              Connect with verified catering partners offering transparent fixed-price menus. Coordinate every booking detail, follow live event milestones, and pay securely only after service completion.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link href="/packages" className="btn-copper">
                Explore Catering Services
                <ArrowUpRight size={15} />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 text-[13px] font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
              >
                Become a Catering Partner
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="mt-12 grid max-w-[500px] grid-cols-3 gap-5 border-t border-white/15 pt-6">
              <div>
                <p className="font-display text-3xl font-semibold text-white">Fixed</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory/55">
                  Per-person rates
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-apricot">৳0 Now</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory/55">
                  Pay after service
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-leaf">Live</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory/55">
                  Event tracking
                </p>
              </div>
            </div>
          </motion.div>

          {/* Layered Hospitality Photography Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[490px]"
          >
            <div className="relative aspect-[0.9] overflow-hidden rounded-[28px] border border-white/15 bg-forest-soft shadow-elevated">
              <img
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1100"
                alt="An upscale catered wedding banquet table with floral centerpiece"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/15 bg-forest/85 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-apricot">
                    Service Milestone Tracker
                  </span>
                  <span className="rounded-full bg-leaf/20 px-2.5 py-0.5 font-semibold text-leaf">
                    Live
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  {['Confirmed', 'Prep', 'Service', 'Settled'].map((stage, i) => (
                    <div key={stage}>
                      <div className={`h-1.5 rounded-full ${i < 3 ? 'bg-apricot' : 'bg-white/25'}`} />
                      <span className="mt-1.5 block text-[9.5px] font-medium text-ivory/75">
                        {stage}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <FloatBadge
              amplitude={4}
              duration={5.8}
              className="absolute -left-6 top-8 hidden rounded-2xl border border-neutralwarm bg-white px-4 py-3 text-charcoal shadow-elevated sm:block"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-sagebg text-forest">
                  <ShieldCheck size={17} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-mutedcopy">
                    Payment Protection
                  </p>
                  <p className="text-xs font-bold text-charcoal">Pay After Completion</p>
                </div>
              </div>
            </FloatBadge>
          </motion.div>
        </div>
      </section>

      {/* B. FEATURED CATERING PACKAGES */}
      <section id="featured" className="section-space">
        <div className="container-shell">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Featured Collection</p>
              <h2 className="display-title mt-2 text-4xl text-charcoal md:text-[54px]">
                Signature menus for{' '}
                <span className="editorial-italic text-terracotta">unforgettable</span> tables.
              </h2>
            </div>
            <Link href="/packages" className="btn-secondary !min-h-[42px] self-start sm:self-auto">
              View All Packages <ArrowUpRight size={14} />
            </Link>
          </Reveal>

          {loading ? (
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[1, 2, 3].map((x) => (
                <div key={x} className="panel overflow-hidden">
                  <div className="aspect-[1.46] animate-pulse bg-linen" />
                  <div className="space-y-2.5 p-5">
                    <div className="h-6 w-2/3 animate-pulse rounded bg-linen" />
                    <div className="h-4 w-full animate-pulse rounded bg-linen" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="panel mt-10 p-10 text-center">
              <UtensilsCrossed className="mx-auto text-terracotta" size={26} />
              <h3 className="mt-3 font-display text-3xl font-semibold text-charcoal">
                Featured menus couldn’t load
              </h3>
              <p className="mt-2 text-xs text-mutedcopy">{error}</p>
              <button onClick={() => void loadHome()} className="btn-primary mt-5">
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          ) : leadPackage ? (
            <div className="mt-10 space-y-6">
              <Reveal>
                <article className="group grid overflow-hidden rounded-3xl border border-neutralwarm bg-white shadow-card transition hover:border-forest/30 hover:shadow-soft lg:grid-cols-[1.12fr_.88fr]">
                  <Link
                    href={`/packages/${leadPackage.id}`}
                    className="relative block min-h-[280px] overflow-hidden bg-linen lg:min-h-[370px]"
                  >
                    <img
                      src={leadPackage.image}
                      alt={leadPackage.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-5 top-5 rounded-full bg-forest px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ivory">
                      Editor’s Pick
                    </span>
                  </Link>
                  <div className="flex flex-col justify-between p-7 sm:p-9">
                    <div>
                      <span className="rounded-full bg-sagebg px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-forest">
                        {leadPackage.categoryName}
                      </span>
                      <h3 className="display-title mt-4 text-4xl text-charcoal">
                        {leadPackage.name}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slatecopy">
                        {leadPackage.description}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-slatecopy">
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} className="text-forest" /> Min {leadPackage.minGuests} guests
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <UtensilsCrossed size={14} className="text-terracotta" />
                          {leadPackage.menuItems?.length || 0} dishes included
                        </span>
                      </div>
                    </div>

                    <div className="ticket-divider mt-7 flex flex-wrap items-center justify-between gap-4 pt-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-mutedcopy">
                          Fixed Price Per Person
                        </p>
                        <p className="font-mono text-2xl font-bold tabular-nums text-terracotta">
                          {formatBDT(leadPackage.pricePerPerson)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/packages/${leadPackage.id}`} className="btn-secondary !min-h-[42px] !px-4 !text-xs">
                          View Details
                        </Link>
                        <Link href={`/booking/${leadPackage.id}`} className="btn-primary !min-h-[42px] !px-5 !text-xs">
                          Book Package
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>

              {restFeatured.length > 0 && (
                <StaggerGrid className="grid gap-5 md:grid-cols-3">
                  {restFeatured.map((item, idx) => (
                    <StaggerItem key={item.id}>
                      <PackageCard item={item} index={idx + 1} />
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              )}
            </div>
          ) : (
            <div className="panel mt-10 p-12 text-center">
              <ChefHat className="mx-auto text-forest" size={28} />
              <p className="mt-3 font-display text-3xl font-semibold text-charcoal">
                New menus arriving shortly.
              </p>
              <Link href="/packages" className="btn-primary mt-5">
                Browse Catalogue
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* C. POPULAR CATERING CATEGORIES (5 Explicit Categories) */}
      <section className="border-y border-neutralwarm bg-sagebg py-20">
        <div className="container-shell">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Popular Categories</p>
              <h2 className="display-title mt-2 text-4xl text-charcoal md:text-[52px]">
                Tailored to every <span className="editorial-italic text-forest">occasion.</span>
              </h2>
            </div>
            <p className="max-w-[360px] text-xs leading-6 text-slatecopy">
              Select a service category to jump straight into matching fixed-price catering packages.
            </p>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categoryCards.map((cat) => (
              <StaggerItem key={cat.name}>
                <Link
                  href={`/packages${cat.id ? `?category=${cat.id}` : `?search=${encodeURIComponent(cat.name.split(' ')[0])}`}`}
                  className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl border border-sagebg-border bg-forest p-5 text-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/35 to-transparent" />
                  <div className="relative">
                    <h3 className="font-display text-2xl font-semibold leading-tight text-white">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-ivory/75">
                      {cat.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-apricot">
                      Explore <ArrowUpRight size={13} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* D. HOW CATERPRO WORKS — 5-STEP VISUAL SEQUENCE */}
      <section className="section-space bg-ivory">
        <div className="container-shell">
          <Reveal className="mx-auto max-w-[650px] text-center">
            <p className="eyebrow">How CaterPro Works</p>
            <h2 className="display-title mt-2 text-4xl text-charcoal md:text-[54px]">
              Five clear steps to a{' '}
              <span className="editorial-italic text-terracotta">seamless</span> event.
            </h2>
            <p className="mt-3 text-sm leading-6 text-slatecopy">
              Every stage keeps customers and catering partners aligned from menu selection through post-event payment.
            </p>
          </Reveal>

          <div className="relative mt-14">
            <div
              aria-hidden="true"
              className="absolute left-8 right-8 top-9 hidden h-[1.5px] bg-neutralwarm lg:block"
            />
            <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {WORKFLOW_STEPS.map((step) => (
                <StaggerItem key={step.num}>
                  <div className="panel relative flex h-full flex-col p-5 transition hover:-translate-y-1 hover:border-forest/30">
                    <div className="flex items-center justify-between">
                      <span className="relative z-10 grid h-11 w-11 place-items-center rounded-xl bg-forest text-ivory shadow-xs">
                        <step.icon size={18} />
                      </span>
                      <span className="font-mono text-xs font-bold text-terracotta">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-[22px] font-semibold leading-tight text-charcoal">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-slatecopy">{step.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* E. WHY CHOOSE CATERPRO — ASYMMETRIC EDITORIAL LAYOUT */}
      <section className="bg-charcoal py-20 text-ivory">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.82fr_1.18fr]">
          <Reveal>
            <p className="eyebrow !text-apricot">Why Choose CaterPro</p>
            <h2 className="display-title mt-3 text-4xl text-white md:text-[54px]">
              Built on clarity, trust, and{' '}
              <span className="editorial-italic text-apricot">craft.</span>
            </h2>
            <p className="mt-4 text-sm leading-7 text-ivory/70">
              CaterPro replaces fragmented catering messages and unexpected quotes with one disciplined hospitality platform for customers, caterers, and administrators.
            </p>
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/15">
              <img
                src="https://images.unsplash.com/photo-1555244162-803834f70033?w=900"
                alt="Professional catering presentation"
                className="aspect-[1.6] w-full object-cover opacity-90"
              />
            </div>
          </Reveal>

          <div className="divide-y divide-white/15 border-y border-white/15">
            {WHY_POINTS.map((point, index) => (
              <Reveal
                key={point.title}
                delay={index * 0.05}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:gap-6"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5 text-apricot">
                  <point.icon size={19} />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-ivory/70">{point.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* F. DYNAMIC TESTIMONIALS */}
      {reviews.length > 0 && (
        <section className="section-space border-b border-neutralwarm bg-white">
          <div className="container-shell">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Guest Testimonials</p>
                <h2 className="display-title mt-2 text-4xl text-charcoal md:text-[50px]">
                  Verified stories from{' '}
                  <span className="editorial-italic text-terracotta">real</span> gatherings.
                </h2>
              </div>
              <p className="max-w-[300px] text-xs leading-5 text-mutedcopy">
                Reviews submitted exclusively after events are completed and paid.
              </p>
            </Reveal>

            <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-3">
              {reviews.slice(0, 3).map((review) => (
                <StaggerItem key={review.id}>
                  <article className="flex h-full flex-col justify-between rounded-2xl border border-neutralwarm bg-ivory p-7">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm tracking-[0.16em] text-terracotta">
                          {'★'.repeat(Math.max(1, Math.min(5, review.rating)))}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-sagebg px-2.5 py-0.5 text-[10px] font-bold text-forest">
                          <CheckCircle2 size={11} /> Verified Event
                        </span>
                      </div>
                      <p className="mt-5 font-display text-2xl font-medium leading-snug text-charcoal">
                        “{review.comment}”
                      </p>
                    </div>
                    <div className="ticket-divider mt-6 pt-4">
                      <p className="text-xs font-bold text-charcoal">{review.customerName}</p>
                      <p className="text-[11px] text-mutedcopy">{review.packageName}</p>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* G. BUSINESS PARTNERSHIP CTA */}
      <section className="section-space">
        <div className="container-shell">
          <Reveal>
            <div className="grid items-center gap-8 overflow-hidden rounded-[28px] border border-sagebg-border bg-sagebg p-8 md:p-14 lg:grid-cols-[1.2fr_.8fr]">
              <div>
                <p className="eyebrow">For Catering Businesses</p>
                <h2 className="display-title mt-2 text-4xl text-charcoal md:text-[54px]">
                  Bring your kitchen to{' '}
                  <span className="editorial-italic text-forest">more tables.</span>
                </h2>
                <p className="mt-4 max-w-[520px] text-sm leading-7 text-slatecopy">
                  Showcase fixed-price menus, manage incoming booking requests, track every event stage, and follow verified revenue inside a dedicated CaterPro partner workspace.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link href="/register" className="btn-primary">
                  Become a Catering Partner <ArrowUpRight size={15} />
                </Link>
                <Link href="/contact" className="btn-secondary">
                  Contact Sales
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
