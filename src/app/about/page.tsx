import Link from 'next/link';
import { ArrowRight, HeartHandshake, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/motion-primitives';

export const metadata = { title: 'Our Story' };

const pillars = [
  {
    num: '01',
    icon: UtensilsCrossed,
    title: 'Menus without mystery',
    text: 'Every included dish, minimum guest count, and fixed per-person rate is published upfront before you send a request.',
  },
  {
    num: '02',
    icon: ShieldCheck,
    title: 'Pay after completion',
    text: 'No surprise deposits. Catering partners track service progress live, and payment unlocks strictly after the event finishes.',
  },
  {
    num: '03',
    icon: HeartHandshake,
    title: 'Built for kitchens too',
    text: 'Independent catering businesses run menus, confirmations, event schedules, and verified payouts inside one calm workspace.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-porcelain pt-6">
      <section className="px-3 sm:px-5">
        <div className="relative mx-auto max-w-[1280px] overflow-hidden rounded-[32px] bg-nocturne px-7 py-16 text-white sm:px-12 md:py-24">
          <div aria-hidden="true" className="nocturne-grid absolute inset-0 opacity-50" />
          <div className="relative max-w-[780px]">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-apricot">
              OUR STORY
            </p>
            <h1 className="display-title mt-4 text-5xl text-white md:text-7xl">
              Good food brings people together. We made planning{' '}
              <span className="editorial-accent text-apricot">effortless.</span>
            </h1>
            <p className="mt-5 max-w-[540px] text-sm leading-7 text-emerald-100/75 sm:text-base">
              CaterPro connects hosts and vetted culinary partners through fixed-price packages, real-time milestones, and protected post-event settlement.
            </p>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="panel overflow-hidden p-2">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200"
                alt="Warm catered dining hall"
                className="aspect-[1.15] w-full rounded-[18px] object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow">WHY WE BUILT IT</p>
            <h2 className="display-title mt-2 text-4xl text-charcoal md:text-5xl">
              Less coordinating. More{' '}
              <span className="editorial-accent text-emeraldbrand">celebrating.</span>
            </h2>
            <p className="mt-4 text-sm leading-7 text-sage">
              Arranging catering for a wedding, summit, or family dinner shouldn’t mean juggling phone calls, shifting PDF quotes, or unclear prep timelines.
            </p>
            <p className="mt-3 text-sm leading-7 text-sage">
              We give both hosts and kitchens a shared source of truth — exact menu inclusions, deterministic booking states, and transparent payment tracking.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/packages" className="btn-primary">
                Explore menus <ArrowRight size={14} />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Contact concierge
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-wire bg-white py-20">
        <div className="container-shell">
          <Reveal className="mb-10 max-w-[540px]">
            <p className="eyebrow">CORE PILLARS</p>
            <h2 className="display-title mt-2 text-4xl text-charcoal">
              Principles behind every table.
            </h2>
          </Reveal>
          <StaggerGrid className="grid gap-5 md:grid-cols-3">
            {pillars.map((item) => (
              <StaggerItem key={item.title}>
                <div className="panel h-full p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emeraldbrand-soft text-emeraldbrand">
                      <item.icon size={20} />
                    </span>
                    <span className="font-mono text-xs font-bold text-sage">{item.num}</span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-sage">{item.text}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
