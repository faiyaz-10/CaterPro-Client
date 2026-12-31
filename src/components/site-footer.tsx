'use client';

import Link from 'next/link';
import { ArrowUpRight, Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/brand-logo';

export function SiteFooter() {
  return (
    <footer className="bg-forest text-ivory">
      <div className="container-shell grid gap-10 py-16 md:grid-cols-[1.3fr_.7fr_.85fr_1.15fr] md:gap-8">
        <div>
          <BrandLogo dark />
          <p className="mt-4 max-w-[290px] text-[13px] leading-6 text-ivory/70">
            An editorial catering marketplace connecting hosts with verified culinary partners — clear menus, live event milestones, and pay-after-completion security.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a
              aria-label="Instagram"
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-ivory/80 transition hover:border-apricot hover:text-white"
            >
              <Instagram size={14} />
            </a>
            <a
              aria-label="X"
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-xs font-bold text-ivory/80 transition hover:border-apricot hover:text-white"
            >
              𝕏
            </a>
            <span className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-semibold text-leaf">
              <ShieldCheck size={12} className="text-apricot" />
              Pay After Service
            </span>
          </div>
        </div>

        <div>
          <p className="eyebrow !text-apricot">Navigation</p>
          <div className="mt-4 grid gap-2.5 text-[13px] text-ivory/75">
            <Link href="/" className="transition hover:text-white">Home</Link>
            <Link href="/packages" className="transition hover:text-white">Catering Services</Link>
            <Link href="/about" className="transition hover:text-white">About Us</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </div>
        </div>

        <div>
          <p className="eyebrow !text-apricot">Services & Contact</p>
          <div className="mt-4 grid gap-3 text-[13px] text-ivory/75">
            <Link href="/register" className="transition hover:text-white">Become a Partner</Link>
            <span className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-apricot" />
              Chattogram, Bangladesh
            </span>
            <a href="mailto:hello@caterpro.app" className="flex items-center gap-2.5 transition hover:text-white">
              <Mail size={15} className="shrink-0 text-apricot" />
              hello@caterpro.app
            </a>
            <a href="tel:+8801700000000" className="flex items-center gap-2.5 transition hover:text-white">
              <Phone size={15} className="shrink-0 text-apricot" />
              +880 1700-000000
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-5">
          <p className="eyebrow !text-apricot">Newsletter</p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-white">
            Seasonal menus & hosting notes.
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-ivory/65">
            Inspiration for weddings, summits, and intimate family dinners.
          </p>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const target = e.currentTarget.querySelector('input');
              if (target) target.value = '';
              toast.success('Newsletter preview only — no emails are stored.');
            }}
          >
            <input
              aria-label="Email address"
              type="email"
              required
              placeholder="Your email address"
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-white outline-none placeholder:text-white/45 focus:border-apricot"
            />
            <button
              aria-label="Subscribe"
              type="submit"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-terracotta text-white transition hover:bg-white hover:text-forest"
            >
              <ArrowUpRight size={15} />
            </button>
          </form>
          <p className="mt-2 text-[10px] text-ivory/45">
            UI preview only — no addresses are saved.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-ivory/55 sm:flex-row">
          <span>© {new Date().getFullYear()} CaterPro. Crafted for memorable hospitality.</span>
          <span>Verified Partners · Transparent Pricing · Secure Checkout</span>
        </div>
      </div>
    </footer>
  );
}
