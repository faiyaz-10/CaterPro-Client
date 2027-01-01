'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Mail, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [formError, setFormError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    setSubmittedMessage('');
    if (form.name.trim().length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (form.subject.trim().length < 3) {
      setFormError('Please enter a subject (at least 3 characters).');
      return;
    }
    if (form.message.trim().length < 10) {
      setFormError('Please describe your inquiry in at least 10 characters.');
      return;
    }
    setLoading(true);
    try {
      const result = await api<{ message: string }>('/contact', { method: 'POST', body: form });
      toast.success(result.message);
      setSubmittedMessage(result.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Message could not be sent.';
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] bg-porcelain pb-16 pt-8">
      <div className="container-shell">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-wire bg-white px-4 py-2 text-xs font-bold text-charcoal transition hover:border-nocturne"
        >
          <ArrowLeft size={13} /> Back home
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.84fr_1.16fr]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <p className="eyebrow">CONCIERGE DESK</p>
            <h1 className="display-title mt-2 text-5xl text-charcoal">
              Let’s talk{' '}
              <span className="editorial-italic text-terracotta">gatherings.</span>
            </h1>
            <p className="mt-3 text-sm leading-6 text-sage">
              Need help sizing a guest count, partnering with CaterPro, or checking a booking? Send us a direct note.
            </p>

            <div className="mt-7 space-y-3">
              {[
                { icon: Mail, label: 'Email', value: 'hello@caterpro.app', href: 'mailto:hello@caterpro.app' },
                { icon: Phone, label: 'Phone', value: '+880 1700-000000', href: 'tel:+8801700000000' },
                { icon: MapPin, label: 'Location', value: 'Chattogram, Bangladesh', href: '' },
              ].map((row) => (
                <div key={row.label} className="panel flex items-center gap-3.5 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emeraldbrand-soft text-emeraldbrand">
                    <row.icon size={16} />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-sage">
                      {row.label}
                    </p>
                    {row.href ? (
                      <a href={row.href} className="text-sm font-bold text-charcoal transition hover:text-terracotta">
                        {row.value}
                      </a>
                    ) : (
                      <p className="text-sm font-bold text-charcoal">{row.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-3xl bg-nocturne p-5 text-white">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-apricot">
                <Clock3 size={13} /> Dedicated Support
              </div>
              <p className="mt-2 text-xs leading-5 text-emerald-100/70">
                Every message goes straight to our operations team for timely follow-up.
              </p>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06 }}
            onSubmit={submit}
            noValidate
            className="panel p-6 sm:p-9"
          >
            <p className="eyebrow">SEND A NOTE</p>
            <h2 className="display-title mt-1 text-3xl text-charcoal">How can we help?</h2>
            {submittedMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-sagebg-border bg-sagebg p-4 text-xs font-medium text-forest"
              >
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                <span>{submittedMessage}</span>
              </div>
            )}
            {formError && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-red-200 bg-danger-soft p-4 text-xs font-medium text-danger"
              >
                {formError}
              </div>
            )}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="label">Full name</label>
                <input
                  id="contact-name"
                  className="field"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="label">Email address</label>
                <input
                  id="contact-email"
                  className="field"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@domain.com"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="contact-subject" className="label">Subject</label>
                <input
                  id="contact-subject"
                  className="field"
                  required
                  minLength={3}
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Topic of your inquiry"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="contact-message" className="label">Message</label>
                <textarea
                  id="contact-message"
                  className="field min-h-[150px] resize-y"
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your event, date, or question…"
                />
              </div>
            </div>
            <button disabled={loading} className="btn-primary mt-6 w-full disabled:opacity-50">
              {loading ? 'Sending…' : 'Send message'}
              <ArrowRight size={14} />
            </button>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
