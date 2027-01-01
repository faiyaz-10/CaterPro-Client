'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/brand-logo';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  function handleSubscribe(event: FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatusMessage('');
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setEmail('');
    setStatusMessage('Thanks for your interest! Newsletter signup is a UI preview only — no email was stored.');
    toast.info('Newsletter preview only — no emails are stored.');
  }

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
              rel="noopener noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-ivory/80 transition hover:border-apricot hover:text-white"
            >
              <Instagram size={14} />
            </a>
            <a
              aria-label="X"
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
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
          <nav aria-label="Footer navigation" className="mt-4 grid gap-2.5 text-[13px] text-ivory/75">
            <Link href="/" className="transition hover:text-white">Home</Link>
            <Link href="/packages" className="transition hover:text-white">Catering Services</Link>
            <Link href="/about" className="transition hover:text-white">About Us</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </nav>
        </div>

        <div>
          <p className="eyebrow !text-apricot">Services &amp; Contact</p>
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
            Seasonal menus &amp; hosting notes.
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-ivory/65">
            Inspiration for weddings, summits, and intimate family dinners.
          </p>
          <form className="mt-4 flex flex-col gap-2 sm:flex-row" noValidate onSubmit={handleSubscribe}>
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-newsletter-email"
              aria-label="Email address"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'footer-newsletter-error' : statusMessage ? 'footer-newsletter-status' : undefined}
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError('');
                if (statusMessage) setStatusMessage('');
              }}
              placeholder="Your email address"
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-white outline-none placeholder:text-white/45 focus:border-apricot"
            />
            <button
              type="submit"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-terracotta px-4 text-xs font-semibold text-white transition hover:bg-white hover:text-forest"
            >
              Subscribe
              <ArrowUpRight size={14} />
            </button>
          </form>
          {error && (
            <p id="footer-newsletter-error" role="alert" className="mt-2 text-[11px] font-medium text-[#FFD0C8]">
              {error}
            </p>
          )}
          {statusMessage && (
            <p
              id="footer-newsletter-status"
              role="status"
              className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-leaf"
            >
              <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-apricot" />
              {statusMessage}
            </p>
          )}
          <p className="mt-2 text-[10px] text-ivory/45">
            UI preview only — no addresses are saved.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-ivory/55 sm:flex-row">
          <span>© 2027 CaterPro. Crafted for memorable hospitality.</span>
          <span>Verified Partners · Transparent Pricing · Secure Checkout</span>
        </div>
      </div>
    </footer>
  );
}
