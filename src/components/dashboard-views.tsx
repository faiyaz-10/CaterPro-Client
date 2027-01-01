'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChefHat,
  Clock3,
  CreditCard,
  Flag,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, formatBDT, formatDate, statusLabel } from '@/lib/api';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { StatusBadge } from '@/components/ui/status-badge';
import type { Category, Role } from '@/types';

export type Row = Record<string, unknown>;
export type Tx = {
  id: string;
  transactionId: string;
  bookingId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  createdAt: string;
  paidAt?: string;
  customerId?: string;
  managerId?: string;
  customerName?: string;
  customerEmail?: string;
  managerName?: string;
  reviewRequired?: boolean;
  gatewayRiskLevel?: number;
  gatewayRiskTitle?: string;
};
export type PaymentSummary = {
  totalReceived: number;
  successfulTransactions: number;
  pendingAmount: number;
  pendingTransactions: number;
  failedTransactions: number;
  refundedAmount: number;
};
export type MenuDraft = {
  id?: string;
  name: string;
  description: string;
  category: 'Appetizer' | 'Main Course' | 'Dessert' | 'Beverage' | 'Side';
  image: string;
};
export type PackageDraft = {
  name: string;
  description: string;
  categoryId: string;
  image: string;
  pricePerPerson: string;
  minGuests: string;
  additionalInfo: string;
  menuItems: MenuDraft[];
  status: 'published' | 'draft';
};

export const emptyMenu = (): MenuDraft => ({
  name: '',
  description: '',
  category: 'Main Course',
  image: '',
});

export const emptyDraft = (): PackageDraft => ({
  name: '',
  description: '',
  categoryId: '',
  image: '',
  pricePerPerson: '',
  minGuests: '20',
  additionalInfo: '',
  menuItems: [emptyMenu()],
  status: 'published',
});

export const str = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);
export const num = (value: unknown) => (typeof value === 'number' ? value : Number(value || 0));

const moneyKeys: Record<Role, { key: string; label: string; icon: typeof Wallet }[]> = {
  customer: [
    { key: 'totalBookings', label: 'Total Bookings', icon: CalendarDays },
    { key: 'pendingRequests', label: 'Pending Requests', icon: Clock3 },
    { key: 'confirmedBookings', label: 'Confirmed Bookings', icon: BadgeCheck },
    { key: 'completedEvents', label: 'Completed Events', icon: CheckCircle2 },
    { key: 'totalPaid', label: 'Total Amount Paid', icon: Wallet },
  ],
  manager: [
    { key: 'totalPackages', label: 'Total Catering Packages', icon: Package },
    { key: 'totalRequests', label: 'Total Booking Requests', icon: BookOpen },
    { key: 'confirmedBookings', label: 'Confirmed Bookings', icon: BadgeCheck },
    { key: 'completedEvents', label: 'Completed Events', icon: CheckCircle2 },
    { key: 'totalRevenue', label: 'Total Revenue', icon: Banknote },
    { key: 'completedAwaitingPayment', label: 'Completed Events Awaiting Payment', icon: Clock3 },
    { key: 'totalRevenueReceived', label: 'Total Revenue Received', icon: Wallet },
    { key: 'successfulTransactions', label: 'Successful Transactions', icon: CheckCircle2 },
  ],
  admin: [
    { key: 'totalCustomers', label: 'Registered Customers', icon: Users },
    { key: 'totalManagers', label: 'Catering Managers', icon: Store },
    { key: 'totalPackages', label: 'Catering Packages', icon: Package },
    { key: 'totalBookings', label: 'Total Bookings', icon: CalendarDays },
    { key: 'completedEvents', label: 'Completed Events', icon: CheckCircle2 },
    { key: 'completedAwaitingPayment', label: 'Awaiting Payment', icon: Clock3 },
    { key: 'totalRevenueReceived', label: 'Total Revenue Received', icon: Wallet },
  ],
};

export const MetricCard = ({
  title,
  value,
  icon: Icon,
  money = false,
  accent = false,
}: {
  title: string;
  value: number;
  icon: typeof Wallet;
  money?: boolean;
  accent?: boolean;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25 }}
    className={`rounded-xl border p-4 transition-all hover:shadow-soft ${
      accent
        ? 'border-cobalt-ring bg-cobalt-soft/50'
        : 'border-borderline bg-white hover:border-slate-300'
    }`}
  >
    <div className="flex items-center justify-between gap-2">
      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-subtle">
        {title}
      </span>
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
          accent ? 'bg-cobalt text-white' : 'bg-canvas text-slateink'
        }`}
      >
        <Icon size={15} />
      </span>
    </div>
    <p className="mt-3 font-mono text-2xl font-bold tabular-nums tracking-tight text-carbon">
      {money ? formatBDT(value) : new Intl.NumberFormat('en-BD').format(value)}
    </p>
  </motion.div>
);

export const EmptyState = ({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
    <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-cobalt-soft text-cobalt">
      <Package size={20} />
    </span>
    <h3 className="mt-3 font-display text-xl font-semibold text-carbon">{title}</h3>
    <p className="mx-auto mt-1.5 max-w-[360px] text-xs leading-5 text-subtle">{text}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export function Overview({
  role,
  stats,
  rows,
  monthly,
  onNavigate,
}: {
  role: Role;
  stats: Record<string, number>;
  rows: Row[];
  monthly: { month: string; revenue: number }[];
  onNavigate: (path: string) => void;
}) {
  const metrics = moneyKeys[role];
  const paidTotal =
    role === 'customer' ? num(stats.totalPaid) : num(stats.totalRevenueReceived);

  const chartSeries = monthly.length
    ? monthly
    : Array.from({ length: 6 }, (_, i) => ({ month: `M${i + 1}`, revenue: 0 }));
  const maxRevenue = Math.max(...chartSeries.map((x) => x.revenue), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2 className="display-title mt-1.5 text-3xl text-carbon">
            {role === 'admin'
              ? 'Platform telemetry'
              : role === 'manager'
                ? 'Partner kitchen overview'
                : 'Your events overview'}
          </h2>
          <p className="mt-1 text-xs text-subtle">
            Live metrics synced directly with the CaterPro API.
          </p>
        </div>
        <button
          onClick={() =>
            onNavigate(role === 'customer' ? 'packages' : role === 'manager' ? 'packages' : 'bookings')
          }
          className="btn-primary !min-h-[38px] !rounded-lg !text-xs"
        >
          {role === 'customer'
            ? 'Explore packages'
            : role === 'manager'
              ? 'Manage packages'
              : 'Review bookings'}
          <ArrowRight size={13} />
        </button>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => (
          <MetricCard
            key={metric.key}
            title={metric.label}
            value={num(stats[metric.key])}
            icon={metric.icon}
            money={metric.key.toLowerCase().includes('revenue') || metric.key === 'totalPaid'}
            accent={index === metrics.length - 1}
          />
        ))}
      </div>

      {role === 'customer' && num(stats.totalBookings) > 0 && (
        <div className="panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Booking Breakdown</p>
              <h3 className="mt-0.5 font-display text-2xl font-semibold text-charcoal">
                Your event status summary
              </h3>
            </div>
            <span className="rounded-full bg-sagebg px-3 py-1 font-mono text-xs font-bold text-forest">
              Total Paid: {formatBDT(paidTotal)}
            </span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Pending Requests', value: num(stats.pendingRequests), tone: 'bg-terracotta' },
              { label: 'Confirmed Bookings', value: num(stats.confirmedBookings), tone: 'bg-forest-soft' },
              { label: 'Completed Events', value: num(stats.completedEvents), tone: 'bg-forest' },
            ].map((bar) => {
              const pct = Math.min(100, Math.round((bar.value / Math.max(1, num(stats.totalBookings))) * 100));
              return (
                <div key={bar.label} className="rounded-xl border border-neutralwarm bg-ivory p-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slatecopy">{bar.label}</span>
                    <span className="font-mono font-bold text-charcoal">{bar.value}</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-pebble">
                    <div className={`h-full rounded-full ${bar.tone} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {role !== 'customer' && (
        <div className="grid gap-5 xl:grid-cols-[1.45fr_.55fr]">
          <div className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">REVENUE</p>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-carbon">
                  Monthly verified settlements
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-signal-ring bg-signal-soft px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-signal">
                <TrendingUp size={13} />
                {formatBDT(paidTotal)}
              </span>
            </div>

            <div className="mt-7 flex h-[185px] items-end gap-3 border-b border-borderline pb-2.5">
              {chartSeries.map((item) => {
                const height = Math.max(8, (item.revenue / maxRevenue) * 100);
                return (
                  <div
                    key={item.month}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="pointer-events-none rounded-md bg-carbon px-2 py-1 font-mono text-[10px] font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100">
                      {formatBDT(item.revenue)}
                    </span>
                    <div
                      className="w-full max-w-[44px] rounded-t-md bg-gradient-to-t from-forest to-terracotta transition-all duration-300 group-hover:from-charcoal group-hover:to-forest-soft"
                      style={{ height: `${height}%`, minHeight: '6px' }}
                    />
                    <span className="font-mono text-[10px] font-medium text-subtle">
                      {item.month.slice(5) || item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-forest p-6 text-white">
            <div aria-hidden="true" className="editorial-grid absolute inset-0 opacity-45" />
            <div className="relative">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-apricot">
                WORKFLOW INTEGRITY
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-white">
                Post-event verified payouts.
              </h3>
              <p className="mt-2 text-xs leading-5 text-ivory/75">
                Advance confirmed events cleanly through Preparation, In Progress, and Completed so settlement unlocks automatically.
              </p>
            </div>
            <div className="relative mt-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-mono text-[10px] font-semibold text-leaf">
              <ShieldCheck size={13} className="text-apricot" /> SSLCOMMERZ_VERIFIED
            </div>
          </div>
        </div>
      )}

      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-borderline px-5 py-4">
          <div>
            <p className="eyebrow">
              {role === 'customer'
                ? 'RECENT'
                : role === 'manager'
                  ? 'AWAITING PAYMENT'
                  : 'POPULAR'}
            </p>
            <h3 className="mt-0.5 font-display text-lg font-semibold text-carbon">
              {role === 'customer'
                ? 'Latest bookings'
                : role === 'manager'
                  ? 'Completed events awaiting payment'
                  : 'Most requested packages'}
            </h3>
          </div>
          <button
            onClick={() =>
              onNavigate(role === 'customer' ? 'bookings' : role === 'manager' ? 'payments' : 'packages')
            }
            className="inline-flex items-center gap-1 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-cobalt transition hover:border-cobalt"
          >
            View all <ArrowUpRight size={13} />
          </button>
        </div>

        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left">
              <thead>
                <tr className="border-b border-borderline bg-canvas font-mono text-[10px] font-bold uppercase tracking-wider text-subtle">
                  <th className="px-5 py-3">{role === 'admin' ? 'Package' : 'Reference'}</th>
                  <th className="px-5 py-3">
                    {role === 'customer' ? 'Event Date' : role === 'manager' ? 'Customer' : 'Bookings'}
                  </th>
                  <th className="px-5 py-3">
                    {role === 'customer' ? 'Amount' : role === 'manager' ? 'Amount' : 'Volume'}
                  </th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((row, i) => (
                  <tr
                    key={str(row.id, String(i))}
                    className="border-b border-borderline/70 transition-colors last:border-0 hover:bg-canvas/70"
                  >
                    <td className="px-5 py-3.5 text-xs font-semibold text-carbon">
                      {role === 'admin'
                        ? str(row.name, 'Package')
                        : str(
                            row.packageSnapshot && (row.packageSnapshot as Row).name,
                            role === 'manager' ? 'Completed event' : 'Booking'
                          )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-subtle">
                      {role === 'customer'
                        ? row.eventDate
                          ? formatDate(str(row.eventDate))
                          : '—'
                        : role === 'manager'
                          ? str(row.customerName)
                          : num(row.bookings)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold tabular-nums text-carbon">
                      {role === 'admin'
                        ? `${num(row.bookings)} bookings`
                        : formatBDT(num(row.totalAmount))}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {role === 'admin' ? (
                        <span className="rounded-md bg-well px-2 py-0.5 font-mono text-[10px] font-bold text-carbon">
                          #{i + 1}
                        </span>
                      ) : (
                        <StatusBadge value={str(row.status, 'pending')} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-subtle">
            No recent activity yet. Records will populate automatically.
          </div>
        )}
      </div>
    </div>
  );
}

type Notice = {
  id: string;
  title: string;
  message: string;
  type: string;
  bookingId?: string | null;
  readAt?: string | null;
  createdAt: string;
};

export function NotificationFeed({ role }: { role: Role }) {
  const [items, setItems] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const result = await api<{ items: Notice[]; unreadCount: number }>('/notifications/mine', {
        auth: true,
      });
      setItems(result.items || []);
      setUnread(result.unreadCount || 0);
    } catch {
      setItems([]);
      setUnread(0);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function markRead(id: string) {
    try {
      await api(`/notifications/${id}/read`, { method: 'PATCH', auth: true, body: {} });
      setItems((current) =>
        current.map((item) => (item.id === id ? { ...item, readAt: new Date().toISOString() } : item))
      );
      setUnread((current) => Math.max(0, current - 1));
    } catch {
      toast.error('Could not update this notification.');
    }
  }

  async function markAllRead() {
    setBusy(true);
    try {
      await api('/notifications/read-all', { method: 'PATCH', auth: true, body: {} });
      const readAt = new Date().toISOString();
      setItems((current) => current.map((item) => ({ ...item, readAt })));
      setUnread(0);
      toast.success('All updates marked as read.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update notifications.');
    } finally {
      setBusy(false);
    }
  }

  if (!loaded || !items.length) return null;

  return (
    <section className="panel mb-6 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-cobalt-soft text-cobalt">
            <Bell size={15} />
          </span>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-semibold text-carbon">Notifications</h2>
            {unread > 0 && (
              <span className="rounded-md bg-cobalt px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                {unread} NEW
              </span>
            )}
          </div>
        </div>
        {unread > 0 && (
          <button
            disabled={busy}
            onClick={() => void markAllRead()}
            className="text-xs font-semibold text-cobalt hover:underline disabled:opacity-50"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="mt-3 grid gap-2">
        {items.slice(0, 4).map((item) => (
          <div
            key={item.id}
            className={`flex flex-col justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 sm:flex-row sm:items-center ${
              item.readAt ? 'border-borderline bg-canvas' : 'border-cobalt-ring bg-cobalt-soft/45'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    item.readAt ? 'bg-slate-300' : 'bg-cobalt'
                  }`}
                />
                <p className="text-xs font-semibold text-carbon">{item.title}</p>
              </div>
              <p className="mt-0.5 pl-3.5 text-[11px] text-subtle">{item.message}</p>
              <p className="mt-0.5 pl-3.5 font-mono text-[10px] text-subtle">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
            {item.bookingId && (
              <Link
                href={`/dashboard/${role}/bookings/${item.bookingId}`}
                onClick={() => {
                  if (!item.readAt) void markRead(item.id);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-borderline bg-white px-2.5 py-1 text-[11px] font-semibold text-cobalt transition hover:border-cobalt"
              >
                Open <ArrowUpRight size={12} />
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function CustomerExplore() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ items: Row[] }>('/packages?limit=9')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">CATALOGUE</p>
          <h2 className="display-title mt-1 text-3xl text-carbon">Explore packages</h2>
        </div>
        <Link href="/packages" className="btn-secondary !min-h-[36px] !rounded-lg !text-xs">
          Full directory <ArrowUpRight size={13} />
        </Link>
      </div>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((x) => (
            <div key={x} className="h-56 animate-pulse rounded-xl border border-borderline bg-white" />
          ))}
        </div>
      ) : items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <Link
              key={str(item.id)}
              href={`/packages/${str(item.id)}`}
              className="group overflow-hidden rounded-xl border border-borderline bg-white transition hover:-translate-y-0.5 hover:border-cobalt/40 hover:shadow-soft"
            >
              <div className="relative h-40 overflow-hidden bg-well">
                <img
                  src={str(item.image)}
                  alt={str(item.name)}
                  onError={(event) => {
                    event.currentTarget.src =
                      'https://images.unsplash.com/photo-1555244162-803834f70033?w=700';
                  }}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-carbon">
                  {str(item.categoryName)}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-display text-lg font-semibold text-carbon group-hover:text-cobalt">
                  {str(item.name)}
                </h3>
                <p className="mt-2 font-mono text-xs font-bold tabular-nums text-cobalt">
                  {formatBDT(num(item.pricePerPerson))}
                  <span className="ml-1 font-sans font-normal text-subtle">
                    / guest · {num(item.minGuests)}+
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No published packages"
          text="Catering partners are currently preparing menus. Check back shortly."
        />
      )}
    </div>
  );
}

export function BookingsView({
  role,
  rows,
  onAction,
  saving,
  onSearch,
  bookingStatus,
  setBookingStatus,
  paymentStatus,
  setPaymentStatus,
  manager,
  setManager,
  eventDate,
  setEventDate,
}: {
  role: Role;
  rows: Row[];
  onAction: (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<boolean>;
  saving: boolean;
  onSearch: (value: string) => void;
  bookingStatus: string;
  setBookingStatus: (v: string) => void;
  paymentStatus: string;
  setPaymentStatus: (v: string) => void;
  manager: string;
  setManager: (v: string) => void;
  eventDate: string;
  setEventDate: (v: string) => void;
}) {
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    path: string;
    body: unknown;
  } | null>(null);

  const title =
    role === 'customer'
      ? 'My bookings'
      : role === 'manager'
        ? 'Bookings & event schedule'
        : 'All platform bookings';

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">BOOKINGS</p>
          <h2 className="display-title mt-1 text-3xl text-carbon">{title}</h2>
          <p className="mt-1 text-xs text-subtle">
            {role === 'customer'
              ? 'Monitor confirmations, milestones, and payment status.'
              : role === 'manager'
                ? 'Accept requests and progress events from preparation to completion.'
                : 'Audit every booking across the marketplace.'}
          </p>
        </div>
        {role === 'customer' && (
          <Link href="/packages" className="btn-primary !min-h-[38px] !rounded-lg !text-xs">
            New booking <ArrowRight size={13} />
          </Link>
        )}
      </div>

      {role === 'admin' && (
        <div className="panel mb-5 grid gap-2.5 p-3.5 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              className="field !min-h-[40px] !pl-9"
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search customer"
            />
          </div>
          <input
            className="field !min-h-[40px]"
            value={manager}
            onChange={(e) => setManager(e.target.value)}
            placeholder="Manager name"
          />
          <input
            className="field !min-h-[40px]"
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
          <select
            className="field !min-h-[40px]"
            value={bookingStatus}
            onChange={(e) => setBookingStatus(e.target.value)}
          >
            <option value="">All booking statuses</option>
            {['pending', 'confirmed', 'preparation', 'in_progress', 'completed', 'rejected', 'cancelled'].map(
              (v) => (
                <option key={v} value={v}>
                  {statusLabel(v)}
                </option>
              )
            )}
          </select>
          <select
            className="field !min-h-[40px]"
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
          >
            <option value="">All payment statuses</option>
            {['pending', 'paid', 'failed', 'refunded'].map((v) => (
              <option key={v} value={v}>
                {statusLabel(v)}
              </option>
            ))}
          </select>
        </div>
      )}

      {rows.length ? (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-borderline bg-canvas font-mono text-[10px] font-bold uppercase tracking-wider text-subtle">
                  <th className="px-5 py-3">Package / Party</th>
                  <th className="px-5 py-3">Event Date</th>
                  <th className="px-5 py-3">Guests</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const packageName = str(
                    (row.packageSnapshot as Row | undefined)?.name,
                    str((row.package as Row | undefined)?.name, 'Catering service')
                  );
                  return (
                    <tr
                      key={str(row.id)}
                      className="border-b border-borderline/70 transition-colors last:border-0 hover:bg-canvas/70"
                    >
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-carbon">{packageName}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-subtle">
                          {role === 'customer'
                            ? `REF-${str(row.id).slice(-6).toUpperCase()}`
                            : str(row.customerName)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slateink">
                        {row.eventDate ? formatDate(str(row.eventDate)) : '—'}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-carbon">
                        {num(row.guestCount)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold tabular-nums text-carbon">
                        {formatBDT(num(row.totalAmount))}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={str(row.status, 'pending')} />
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={str(row.paymentStatus, 'pending')} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          {role === 'manager' && row.status === 'pending' && (
                            <>
                              <button
                                disabled={saving}
                                onClick={() =>
                                  void onAction(`/bookings/${str(row.id)}/decision`, 'PATCH', {
                                    decision: 'confirmed',
                                  })
                                }
                                className="rounded-md bg-signal-soft px-2.5 py-1 text-[11px] font-semibold text-signal hover:bg-emerald-100"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() =>
                                  setConfirmAction({
                                    title: 'Reject booking request?',
                                    message: 'This request will be marked as rejected and the customer will be notified.',
                                    confirmLabel: 'Reject request',
                                    path: `/bookings/${str(row.id)}/decision`,
                                    body: { decision: 'rejected' },
                                  })
                                }
                                className="rounded-md bg-danger-soft px-2.5 py-1 text-[11px] font-semibold text-danger hover:bg-red-100"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {role === 'customer' && row.status === 'pending' && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                setConfirmAction({
                                  title: 'Cancel pending request?',
                                  message: 'Are you sure you want to cancel this pending booking request?',
                                  confirmLabel: 'Cancel booking',
                                  path: `/bookings/${str(row.id)}/cancel`,
                                  body: {},
                                })
                              }
                              className="rounded-md bg-danger-soft px-2.5 py-1 text-[11px] font-semibold text-danger hover:bg-red-100"
                            >
                              Cancel
                            </button>
                          )}
                          <Link
                            href={`/dashboard/${role}/bookings/${str(row.id)}`}
                            className="rounded-md border border-borderline bg-white px-2.5 py-1 text-[11px] font-semibold text-carbon transition hover:border-cobalt hover:text-cobalt"
                          >
                            Details
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No bookings found"
          text={
            role === 'customer'
              ? 'Submitted booking requests will appear here.'
              : 'New incoming requests will appear here automatically.'
          }
          action={
            role === 'customer' ? (
              <Link href="/packages" className="btn-primary !rounded-lg">
                Explore packages
              </Link>
            ) : undefined
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title || ''}
        message={confirmAction?.message || ''}
        confirmLabel={confirmAction?.confirmLabel || 'Confirm'}
        busy={saving}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          const pending = confirmAction;
          void onAction(pending.path, 'PATCH', pending.body).then(() => setConfirmAction(null));
        }}
      />
    </div>
  );
}

export function BookingDetail({
  role,
  detail,
  saving,
  onAction,
  onCheckout,
  onBack,
}: {
  role: Role;
  detail: Row;
  saving: boolean;
  onAction: (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<boolean>;
  onCheckout: (id: string) => Promise<void>;
  onBack: () => void;
}) {
  const [review, setReview] = useState<Row | null>(null);
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reportCategory, setReportCategory] = useState('service');
  const [reportMessage, setReportMessage] = useState('');
  const [reportSaving, setReportSaving] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    if (role === 'customer' && detail.id && detail.paymentStatus === 'paid') {
      api<{ items: Row[] }>('/reviews/mine', { auth: true })
        .then((res) =>
          setReview((res.items || []).find((item) => item.bookingId === detail.id) || null)
        )
        .catch(() => setReview(null));
    }
  }, [role, detail.id, detail.paymentStatus]);

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    setReviewSaving(true);
    try {
      const result = await api<{ item: Row; message: string }>('/reviews', {
        method: 'POST',
        auth: true,
        body: {
          bookingId: detail.id,
          rating: Number(reviewRating),
          comment: reviewComment,
        },
      });
      setReview(result.item);
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Your review could not be sent.');
    } finally {
      setReviewSaving(false);
    }
  }

  async function submitIssue(e: FormEvent) {
    e.preventDefault();
    setReportSaving(true);
    try {
      const result = await api<{ message: string }>(`/bookings/${str(detail.id)}/report`, {
        method: 'POST',
        auth: true,
        body: { category: reportCategory, message: reportMessage },
      });
      toast.success(result.message);
      setReportSent(true);
      setReportMessage('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Your report could not be submitted.');
    } finally {
      setReportSaving(false);
    }
  }

  const pkg = (detail.packageSnapshot || {}) as Row;
  const manager = (detail.manager || {}) as Row;
  const customer = (detail.customer || {}) as Row;
  const history = Array.isArray(detail.statusHistory) ? (detail.statusHistory as Row[]) : [];
  const steps = ['confirmed', 'preparation', 'in_progress', 'completed'];
  const currentIndex = steps.indexOf(str(detail.status));
  const next = steps[currentIndex + 1];

  return (
    <div>
      <button
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-subtle transition hover:text-cobalt"
      >
        <ArrowLeft size={13} /> Back to bookings
      </button>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <section className="space-y-5">
          <div className="panel p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">REF · {str(detail.id).slice(-8).toUpperCase()}</p>
                <h2 className="display-title mt-1 text-3xl text-carbon">
                  {str(pkg.name, 'Catering service')}
                </h2>
                <p className="mt-1 text-xs text-subtle">{str(pkg.categoryName)}</p>
              </div>
              <StatusBadge value={str(detail.status, 'pending')} />
            </div>

            <div className="mt-5 grid gap-4 rounded-xl border border-borderline bg-canvas p-4 sm:grid-cols-2">
              <Info label="Event type" value={str(detail.eventType)} />
              <Info
                label="Event date"
                value={detail.eventDate ? formatDate(str(detail.eventDate)) : '—'}
              />
              <Info label="Venue" value={str(detail.location)} />
              <Info label="Guest count" value={`${num(detail.guestCount)} guests`} mono />
              <Info label="Rate / person" value={formatBDT(num(detail.pricePerPerson))} mono />
              <Info label="Total amount" value={formatBDT(num(detail.totalAmount))} mono />
            </div>

            {Boolean(detail.specialInstructions) && (
              <div className="mt-4 rounded-xl border border-borderline bg-cobalt-soft/45 p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cobalt">
                  Special Instructions
                </p>
                <p className="mt-1 text-xs leading-5 text-carbon">
                  {str(detail.specialInstructions)}
                </p>
              </div>
            )}
          </div>

          <div className="panel p-6">
            <p className="eyebrow">LIFECYCLE</p>
            <h3 className="mt-1 font-display text-xl font-semibold text-carbon">
              Event execution milestones
            </h3>

            <div className="mt-5 grid grid-cols-4 gap-2">
              {steps.map((step, index) => {
                const reached = currentIndex >= index;
                return (
                  <div key={step} className="min-w-0">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        reached ? 'bg-cobalt' : 'bg-well'
                      }`}
                    />
                    <p
                      className={`mt-2 break-words text-[10px] font-semibold ${
                        reached ? 'text-carbon' : 'text-subtle'
                      }`}
                    >
                      {statusLabel(step)}
                    </p>
                  </div>
                );
              })}
            </div>

            {history.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-borderline pt-5">
                {history
                  .slice()
                  .reverse()
                  .map((entry, index) => (
                    <div key={index} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cobalt" />
                      <div>
                        <p className="text-xs font-semibold text-carbon">
                          {statusLabel(str(entry.status))}
                        </p>
                        <p className="text-[11px] text-subtle">{str(entry.note)}</p>
                        <p className="font-mono text-[10px] text-subtle">
                          {entry.at ? new Date(str(entry.at)).toLocaleString() : ''}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {role === 'manager' && next && (
              <button
                disabled={saving}
                onClick={() =>
                  void onAction(`/bookings/${str(detail.id)}/progress`, 'PATCH', { status: next })
                }
                className="btn-primary mt-5 !rounded-lg"
              >
                Advance to {statusLabel(next)} <ArrowRight size={14} />
              </button>
            )}

            {role === 'manager' && detail.status === 'completed' && (
              <p className="mt-4 rounded-xl bg-signal-soft p-3 text-xs font-medium text-signal">
                Event completed. Settlement updates automatically after the customer pays.
              </p>
            )}
          </div>

          {Array.isArray(pkg.menuItems) && (
            <div className="panel p-6">
              <p className="eyebrow">INCLUDED MENU</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-carbon">
                Dish breakdown
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(pkg.menuItems as Row[]).map((food, index) => (
                  <div
                    key={index}
                    className="flex gap-3 rounded-xl border border-borderline bg-canvas p-3"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-cobalt shadow-xs">
                      <ChefHat size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] font-bold uppercase text-cobalt">
                        {str(food.category)}
                      </p>
                      <p className="text-xs font-semibold text-carbon">{str(food.name)}</p>
                      <p className="mt-0.5 text-[11px] leading-4 text-subtle">
                        {str(food.description)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          {role === 'customer' && detail.paymentStatus === 'paid' && (
            <div className="panel p-5">
              <p className="eyebrow">REVIEW</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-carbon">
                Rate this event
              </h3>
              {review ? (
                <div className="mt-3 rounded-xl bg-signal-soft p-3.5">
                  <p className="text-xs tracking-[0.16em] text-amberwarn">
                    {'★'.repeat(num(review.rating))}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-carbon">{str(review.comment)}</p>
                  <p className="mt-1.5 font-mono text-[10px] font-bold text-signal">SUBMITTED</p>
                </div>
              ) : (
                <form onSubmit={submitReview} className="mt-3 space-y-3">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(String(star))}
                        className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
                          Number(reviewRating) >= star
                            ? 'border-amber-300 bg-amberwarn-soft text-amberwarn'
                            : 'border-borderline bg-canvas text-subtle'
                        }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          size={14}
                          fill={Number(reviewRating) >= star ? 'currentColor' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="field min-h-[90px]"
                    required
                    minLength={8}
                    maxLength={700}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share what stood out about the food and service…"
                  />
                  <button disabled={reviewSaving} className="btn-primary w-full !rounded-lg">
                    {reviewSaving ? 'Sending…' : 'Submit review'}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="panel p-5">
            <p className="eyebrow">PAYMENT</p>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-subtle">Total amount</span>
                <strong className="font-mono text-sm tabular-nums text-carbon">
                  {formatBDT(num(detail.totalAmount))}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-subtle">Status</span>
                <StatusBadge value={str(detail.paymentStatus, 'pending')} />
              </div>
            </div>

            <div className="mt-4 border-t border-borderline pt-4">
              {detail.status === 'completed' &&
              detail.paymentStatus !== 'paid' &&
              role === 'customer' ? (
                (detail.transaction as Row | undefined)?.reviewRequired === true ? (
                  <p className="rounded-xl bg-amberwarn-soft p-3 text-xs text-amberwarn">
                    Your gateway response has been flagged for review. Contact support before retrying.
                  </p>
                ) : (
                  <>
                    <p className="text-xs leading-5 text-subtle">
                      Event marked completed. Settle securely via SSLCommerz.
                    </p>
                    <button
                      onClick={() => void onCheckout(str(detail.id))}
                      disabled={saving}
                      className="btn-primary mt-3 w-full !rounded-lg"
                    >
                      <CreditCard size={14} /> Pay {formatBDT(num(detail.totalAmount))}
                    </button>
                  </>
                )
              ) : detail.paymentStatus === 'paid' ? (
                <div className="rounded-xl bg-signal-soft p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-signal">
                    <CheckCircle2 size={15} /> Payment verified
                  </p>
                  <p className="mt-1.5 font-mono text-[10px] text-carbon">
                    TX:{' '}
                    {str(
                      detail.paymentId,
                      str((detail.transaction as Row | undefined)?.transactionId, '—')
                    )}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] leading-5 text-subtle">
                  {role === 'customer'
                    ? 'Checkout unlocks once the event is marked Completed.'
                    : 'Customer can settle once this event is marked Completed.'}
                </p>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <p className="eyebrow">CONTACTS</p>
            {role !== 'customer' && (
              <div className="mt-3">
                <p className="font-mono text-[10px] font-bold uppercase text-subtle">Customer</p>
                <p className="mt-0.5 text-xs font-semibold text-carbon">
                  {str(customer.name, str(detail.customerName))}
                </p>
                <p className="text-[11px] text-subtle">
                  {str(customer.email, str(detail.customerEmail))}
                </p>
                <p className="font-mono text-[11px] text-subtle">{str(customer.phone)}</p>
              </div>
            )}
            {role !== 'manager' && (
              <div className="mt-3 border-t border-borderline pt-3">
                <p className="font-mono text-[10px] font-bold uppercase text-subtle">
                  Catering Partner
                </p>
                <p className="mt-0.5 text-xs font-semibold text-carbon">
                  {str(manager.name, str(detail.managerName))}
                </p>
                <p className="font-mono text-[11px] text-subtle">{str(manager.phone)}</p>
                <p className="text-[11px] text-subtle">{str(manager.address)}</p>
              </div>
            )}
          </div>

          {role !== 'admin' && (
            <div className="panel p-5">
              <p className="eyebrow">ESCALATION</p>
              <h3 className="mt-1 font-display text-lg font-semibold text-carbon">
                Report an issue
              </h3>
              {reportSent ? (
                <p className="mt-2.5 rounded-xl bg-signal-soft p-3 text-xs text-signal">
                  Report submitted to the Admin team. Check notifications for updates.
                </p>
              ) : (
                <form onSubmit={submitIssue} className="mt-3 space-y-3">
                  <select
                    className="field !min-h-[40px]"
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                  >
                    <option value="service">Service quality</option>
                    <option value="payment">Payment</option>
                    <option value="schedule">Event schedule</option>
                    <option value="communication">Communication</option>
                    <option value="other">Other</option>
                  </select>
                  <textarea
                    className="field min-h-[85px]"
                    minLength={10}
                    maxLength={1200}
                    required
                    value={reportMessage}
                    onChange={(e) => setReportMessage(e.target.value)}
                    placeholder="Describe the issue…"
                  />
                  <button disabled={reportSaving} className="btn-secondary w-full !rounded-lg">
                    {reportSaving ? 'Submitting…' : 'Submit report'} <Flag size={13} />
                  </button>
                </form>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Info({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-subtle">
        {label}
      </p>
      <p className={`mt-0.5 text-xs font-semibold text-carbon ${mono ? 'font-mono' : ''}`}>
        {value}
      </p>
    </div>
  );
}

export function ReportsView({
  rows,
  onAction,
  saving,
}: {
  rows: Row[];
  onAction: (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<boolean>;
  saving: boolean;
}) {
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const open = rows.filter((row) => row.status !== 'resolved').length;

  async function confirmResolve(e: FormEvent) {
    e.preventDefault();
    if (!resolvingId) return;
    const ok = await onAction(`/bookings/reports/${resolvingId}`, 'PATCH', {
      status: 'resolved',
      resolutionNote,
    });
    if (ok) {
      setResolvingId(null);
      setResolutionNote('');
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">INTEGRITY DESK</p>
          <h2 className="display-title mt-1 text-3xl text-carbon">Reported issues</h2>
        </div>
        <div className="rounded-xl border border-borderline bg-white px-4 py-2.5">
          <span className="font-mono text-[10px] font-bold uppercase text-subtle">Open</span>
          <p className="font-mono text-xl font-bold text-danger">{open}</p>
        </div>
      </div>

      {rows.length ? (
        <div className="space-y-3.5">
          {rows.map((report) => {
            const id = str(report.id);
            const isResolving = resolvingId === id;
            return (
              <article key={id} className="panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-cobalt-soft px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cobalt">
                        {statusLabel(str(report.category, 'other'))}
                      </span>
                      <StatusBadge value={str(report.status, 'open')} />
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-carbon">
                      {str(report.packageName, 'Catering booking')}
                    </h3>
                    <p className="text-[11px] text-subtle">
                      {str(report.reporterName)} · {statusLabel(str(report.reporterRole))} ·{' '}
                      {new Date(str(report.createdAt)).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/admin/bookings/${str(report.bookingId)}`}
                    className="rounded-md border border-borderline bg-white px-2.5 py-1 text-[11px] font-semibold text-cobalt hover:border-cobalt"
                  >
                    Open booking
                  </Link>
                </div>

                <p className="mt-3 whitespace-pre-wrap rounded-xl bg-canvas p-3.5 text-xs leading-5 text-carbon">
                  {str(report.message)}
                </p>

                {Boolean(report.resolutionNote) && (
                  <p className="mt-2.5 rounded-lg bg-signal-soft p-2.5 text-xs text-signal">
                    <strong>Resolution:</strong> {str(report.resolutionNote)}
                  </p>
                )}

                {isResolving && (
                  <form
                    onSubmit={confirmResolve}
                    className="mt-3 rounded-xl border border-cobalt-ring bg-cobalt-soft/40 p-3.5"
                  >
                    <label className="label">Resolution note (optional)</label>
                    <textarea
                      className="field min-h-[75px]"
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      placeholder="Record resolution details…"
                    />
                    <div className="mt-2.5 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setResolvingId(null);
                          setResolutionNote('');
                        }}
                        className="btn-secondary !min-h-[34px] !rounded-lg !px-3 !text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={saving}
                        className="btn-primary !min-h-[34px] !rounded-lg !px-3 !text-xs"
                      >
                        Confirm resolve <Check size={12} />
                      </button>
                    </div>
                  </form>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-borderline pt-3.5">
                  <span className="text-[11px] text-subtle">
                    Customer: <strong className="text-carbon">{str(report.customerName)}</strong> ·
                    Partner: <strong className="text-carbon">{str(report.managerName)}</strong>
                  </span>
                  {report.status !== 'resolved' && !isResolving && (
                    <div className="flex gap-2">
                      {report.status !== 'in_review' && (
                        <button
                          disabled={saving}
                          onClick={() =>
                            void onAction(`/bookings/reports/${id}`, 'PATCH', {
                              status: 'in_review',
                            })
                          }
                          className="btn-secondary !min-h-[34px] !rounded-lg !px-3 !text-[11px]"
                        >
                          Mark in review
                        </button>
                      )}
                      <button
                        disabled={saving}
                        onClick={() => {
                          setResolvingId(id);
                          setResolutionNote('');
                        }}
                        className="btn-primary !min-h-[34px] !rounded-lg !px-3 !text-[11px]"
                      >
                        Resolve <Check size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No open reports"
          text="Escalated concerns from customers or partners appear here."
        />
      )}
    </div>
  );
}

export function PaymentsView({
  role,
  transactions,
  summary,
  awaiting,
}: {
  role: Role;
  transactions: Tx[];
  summary: PaymentSummary;
  awaiting: Row[];
}) {
  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">FINANCE LEDGER</p>
        <h2 className="display-title mt-1 text-3xl text-carbon">
          {role === 'admin' ? 'All transactions' : 'Payments & revenue'}
        </h2>
        <p className="mt-1 text-xs text-subtle">
          Server-verified payment records synced directly with SSLCommerz.
        </p>
      </div>

      <div className="mb-5 grid gap-3.5 sm:grid-cols-3">
        <MetricCard title="Revenue received" value={summary.totalReceived} icon={Wallet} money accent />
        <MetricCard
          title="Successful payments"
          value={summary.successfulTransactions}
          icon={CheckCircle2}
        />
        <MetricCard title="Pending amount" value={summary.pendingAmount} icon={Clock3} money />
      </div>

      {role !== 'customer' && awaiting.length > 0 && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amberwarn-soft p-4">
          <p className="font-mono text-[10px] font-bold uppercase text-amberwarn">
            Completed · Awaiting Settlement ({awaiting.length})
          </p>
          <div className="mt-3 space-y-2">
            {awaiting.map((row) => (
              <Link
                key={str(row.id)}
                href={`/dashboard/${role}/bookings/${str(row.id)}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-white px-3.5 py-2.5 text-xs transition hover:border-cobalt"
              >
                <span className="font-semibold text-carbon">
                  {str((row.packageSnapshot as Row | undefined)?.name, 'Catering event')} ·{' '}
                  {str(row.customerName)}
                </span>
                <strong className="font-mono text-cobalt">{formatBDT(num(row.totalAmount))}</strong>
              </Link>
            ))}
          </div>
        </div>
      )}

      {transactions.length ? (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left">
              <thead>
                <tr className="border-b border-borderline bg-canvas font-mono text-[10px] font-bold uppercase tracking-wider text-subtle">
                  <th className="px-5 py-3">Transaction</th>
                  {role === 'admin' && <th className="px-5 py-3">Customer / Partner</th>}
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Booking</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-borderline/70 transition-colors last:border-0 hover:bg-canvas/70"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-semibold text-carbon">
                        {tx.transactionId}
                      </p>
                      <p className="font-mono text-[10px] text-subtle">{tx.bookingId}</p>
                    </td>
                    {role === 'admin' && (
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-carbon">{tx.customerName}</p>
                        <p className="text-[10px] text-subtle">{tx.managerName}</p>
                      </td>
                    )}
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold tabular-nums text-carbon">
                      {formatBDT(tx.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-subtle">{tx.method}</td>
                    <td className="px-5 py-3.5 text-xs text-subtle">
                      {formatDate(tx.paidAt || tx.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      {tx.reviewRequired ? (
                        <span className="rounded-full bg-amberwarn-soft px-2.5 py-0.5 text-[10px] font-semibold text-amberwarn">
                          Risk review
                        </span>
                      ) : (
                        <StatusBadge value={tx.status} />
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/${role}/bookings/${tx.bookingId}`}
                        className="text-xs font-semibold text-cobalt hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No transactions yet"
          text="Verified payment records will appear here once events reach settlement."
        />
      )}
    </div>
  );
}

export function UsersView({
  section,
  rows,
  search,
  setSearch,
  onAction,
  saving,
}: {
  section: string;
  rows: Row[];
  search: string;
  setSearch: (value: string) => void;
  onAction: (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<boolean>;
  saving: boolean;
  onReload: () => Promise<void>;
}) {
  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">ACCESS CONTROL</p>
        <h2 className="display-title mt-1 text-3xl text-carbon">
          {section === 'managers' ? 'Catering managers' : 'Customers'}
        </h2>
      </div>

      <div className="relative mb-5 max-w-[380px]">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email…"
          className="field !min-h-[40px] !pl-10"
        />
      </div>

      {rows.length ? (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-borderline bg-canvas font-mono text-[10px] font-bold uppercase tracking-wider text-subtle">
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Business</th>
                  <th className="px-5 py-3 text-right">Controls</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={str(row.id)}
                    className="border-b border-borderline/70 transition-colors last:border-0 hover:bg-canvas/70"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-carbon">{str(row.name)}</p>
                      <p className="text-[11px] text-subtle">{str(row.email)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-cobalt-soft px-2 py-0.5 font-mono text-[10px] font-bold capitalize text-cobalt">
                        {str(row.role)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={row.isActive === false ? 'rejected' : 'confirmed'} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-subtle">
                      {str(row.businessName, '—')}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        <select
                          aria-label="Change user role"
                          value={str(row.role)}
                          onChange={(e) =>
                            void onAction(`/users/admin/${str(row.id)}/role`, 'PATCH', {
                              role: e.target.value,
                            })
                          }
                          className="rounded-lg border border-borderline bg-white px-2.5 py-1 text-[11px] font-medium"
                        >
                          <option value="customer">Customer</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button
                          disabled={saving}
                          onClick={() =>
                            void onAction(`/users/admin/${str(row.id)}/active`, 'PATCH', {
                              active: row.isActive === false,
                            })
                          }
                          className="rounded-lg border border-borderline bg-white px-2.5 py-1 text-[11px] font-semibold text-carbon hover:border-cobalt"
                        >
                          {row.isActive === false ? 'Activate' : 'Deactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState title="No matching users" text="Try another search query." />
      )}
    </div>
  );
}

export function CategoriesView({
  categories,
  name,
  setName,
  description,
  setDescription,
  image,
  setImage,
  onAction,
  saving,
}: {
  categories: Category[];
  name: string;
  setName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  image: string;
  setImage: (v: string) => void;
  onAction: (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<boolean>;
  saving: boolean;
  onReload: () => Promise<void>;
}) {
  const [editingCat, setEditingCat] = useState<{
    id: string;
    name: string;
    description: string;
    image: string;
  } | null>(null);
  const [deletingCat, setDeletingCat] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (!editingCat) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !saving) setEditingCat(null);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [editingCat, saving]);

  async function create(e: FormEvent) {
    e.preventDefault();
    const done = await onAction('/categories', 'POST', { name, description, image });
    if (done) {
      setName('');
      setDescription('');
      setImage('');
    }
  }

  async function saveCategoryEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingCat) return;
    const done = await onAction(`/categories/${editingCat.id}`, 'PATCH', {
      name: editingCat.name.trim(),
      description: editingCat.description.trim(),
      image: editingCat.image.trim(),
    });
    if (done) setEditingCat(null);
  }

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">TAXONOMY</p>
        <h2 className="display-title mt-1 text-3xl text-carbon">Categories</h2>
      </div>

      <form
        onSubmit={create}
        className="panel mb-6 grid gap-3 p-4 md:grid-cols-[1fr_1.5fr_1.2fr_auto]"
      >
        <input
          className="field !min-h-[42px]"
          placeholder="Category name"
          required
          minLength={3}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="field !min-h-[42px]"
          placeholder="Description"
          required
          minLength={8}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          className="field !min-h-[42px]"
          placeholder="Image URL (optional)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        <button disabled={saving} className="btn-primary !min-h-[42px] !rounded-lg">
          <Plus size={14} /> Add
        </button>
      </form>

      {categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.id} className="panel overflow-hidden">
              <img
                src={
                  cat.image ||
                  'https://images.unsplash.com/photo-1547592180-85f173990554?w=700'
                }
                alt={cat.name}
                onError={(event) => {
                  event.currentTarget.src =
                    'https://images.unsplash.com/photo-1547592180-85f173990554?w=700';
                }}
                className="h-32 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-carbon">{cat.name}</h3>
                  <StatusBadge value={cat.active === false ? 'rejected' : 'confirmed'} />
                </div>
                <p className="mt-1.5 text-xs leading-5 text-subtle">{cat.description}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() =>
                      setEditingCat({
                        id: cat.id,
                        name: cat.name,
                        description: cat.description,
                        image: cat.image || '',
                      })
                    }
                    className="btn-secondary !min-h-[34px] !rounded-lg !px-3 !text-[11px]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() =>
                      void onAction(`/categories/${cat.id}`, 'PATCH', {
                        active: cat.active === false,
                      })
                    }
                    className="btn-secondary !min-h-[34px] flex-1 !rounded-lg !px-3 !text-[11px]"
                  >
                    {cat.active === false ? 'Activate' : 'Deactivate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCat({ id: cat.id, name: cat.name })}
                    className="grid h-[34px] w-9 place-items-center rounded-lg border border-borderline text-danger hover:bg-danger-soft"
                    aria-label="Delete category"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No categories yet" text="Create your first category above." />
      )}

      {editingCat && (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-carbon/50 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!saving) setEditingCat(null);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label="Edit category"
            onSubmit={saveCategoryEdit}
            onClick={(event) => event.stopPropagation()}
            className="panel w-full max-w-md p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-borderline pb-3">
              <h3 className="font-display text-xl font-semibold text-carbon">Edit category</h3>
              <button
                type="button"
                aria-label="Close category editor"
                onClick={() => setEditingCat(null)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-borderline"
              >
                <X size={14} />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="label">Name</label>
                <input
                  className="field"
                  required
                  minLength={3}
                  value={editingCat.name}
                  onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="field min-h-[80px]"
                  required
                  minLength={8}
                  value={editingCat.description}
                  onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Image URL</label>
                <input
                  className="field"
                  value={editingCat.image}
                  onChange={(e) => setEditingCat({ ...editingCat, image: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="btn-secondary !min-h-[38px] !rounded-lg"
              >
                Cancel
              </button>
              <button disabled={saving} className="btn-primary !min-h-[38px] !rounded-lg">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deletingCat)}
        title="Delete category?"
        message={`Remove ${deletingCat?.name || 'this category'}? Categories linked to packages cannot be deleted.`}
        confirmLabel="Delete category"
        busy={saving}
        onCancel={() => setDeletingCat(null)}
        onConfirm={() => {
          if (!deletingCat) return;
          const id = deletingCat.id;
          void onAction(`/categories/${id}`, 'DELETE').then(() => setDeletingCat(null));
        }}
      />
    </div>
  );
}

export function ProfileView({
  role,
  draft,
  setDraft,
  onSubmit,
  saving,
}: {
  role: Role;
  draft: Record<string, string>;
  setDraft: (value: Record<string, string>) => void;
  onSubmit: (e: FormEvent) => void;
  saving: boolean;
}) {
  const fields = [
    { key: 'name', label: 'Full name' },
    { key: 'phone', label: 'Contact number' },
    { key: 'address', label: 'Address' },
    { key: 'image', label: 'Profile image URL' },
    ...(role === 'manager'
      ? [
          { key: 'businessName', label: 'Business name' },
          { key: 'businessDescription', label: 'Business description' },
          { key: 'businessImage', label: 'Business image URL' },
        ]
      : []),
  ];

  return (
    <div className="max-w-[820px]">
      <div className="mb-5">
        <p className="eyebrow">SETTINGS</p>
        <h2 className="display-title mt-1 text-3xl text-carbon">
          {role === 'manager' ? 'Business & profile' : 'Profile settings'}
        </h2>
        <p className="mt-1 text-xs text-subtle">
          Use a valid Bangladesh mobile number (+8801XXXXXXXXX) for SSLCommerz checkout compatibility.
        </p>
      </div>

      <form onSubmit={onSubmit} className="panel p-6 md:p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.key}
              className={field.key.toLowerCase().includes('description') ? 'sm:col-span-2' : ''}
            >
              <label htmlFor={`profile-${field.key}`} className="label">{field.label}</label>
              {field.key.toLowerCase().includes('description') ? (
                <textarea
                  id={`profile-${field.key}`}
                  className="field min-h-[110px]"
                  value={draft[field.key] || ''}
                  onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                />
              ) : (
                <input
                  id={`profile-${field.key}`}
                  className="field"
                  value={draft[field.key] || ''}
                  onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                  placeholder={field.key === 'phone' ? '+8801XXXXXXXXX' : field.label}
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end border-t border-borderline pt-4">
          <button disabled={saving} className="btn-primary !rounded-lg">
            {saving ? 'Saving…' : 'Save changes'} <Check size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}

export function PackageEditor({
  draft,
  setDraft,
  categories,
  editing,
  saving,
  onClose,
  onSubmit,
}: {
  draft: PackageDraft;
  setDraft: (value: PackageDraft) => void;
  categories: Category[];
  editing: boolean;
  saving: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}) {
  const update = (key: keyof PackageDraft, value: string) =>
    setDraft({ ...draft, [key]: value } as PackageDraft);

  const updateMenu = (index: number, key: keyof MenuDraft, value: string) =>
    setDraft({
      ...draft,
      menuItems: draft.menuItems.map((item, i) =>
        i === index ? ({ ...item, [key]: value } as MenuDraft) : item
      ),
    });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !saving) onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, saving]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-carbon/55 p-0 backdrop-blur-xs sm:items-center sm:p-5"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={editing ? 'Edit package' : 'Create new package'}
        onSubmit={onSubmit}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[94vh] w-full max-w-[840px] overflow-y-auto rounded-t-2xl border border-borderline bg-canvas p-5 shadow-elevated sm:rounded-2xl md:p-7"
      >
        <div className="sticky top-[-20px] z-10 -mx-5 -mt-5 flex items-center justify-between border-b border-borderline bg-white px-5 py-4 md:-mx-7 md:-mt-7 md:px-7">
          <div>
            <p className="eyebrow">PACKAGE STUDIO</p>
            <h2 className="font-display text-xl font-semibold text-carbon">
              {editing ? 'Edit package' : 'Create new package'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close package editor"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg border border-borderline bg-white hover:border-slate-400"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Package name</label>
            <input
              className="field"
              required
              minLength={3}
              maxLength={90}
              value={draft.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g. Executive Summit Buffet"
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="field"
              required
              value={draft.categoryId}
              onChange={(e) => update('categoryId', e.target.value)}
            >
              <option value="">Choose category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea
              className="field min-h-[85px]"
              required
              minLength={20}
              maxLength={1200}
              value={draft.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Describe the menu highlights and event fit…"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Cover image URL</label>
            <input
              className="field"
              type="url"
              required
              value={draft.image}
              onChange={(e) => update('image', e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div>
            <label className="label">Price per person (BDT)</label>
            <input
              className="field font-mono"
              type="number"
              min="1"
              step="1"
              required
              value={draft.pricePerPerson}
              onChange={(e) => update('pricePerPerson', e.target.value)}
              placeholder="850"
            />
          </div>
          <div>
            <label className="label">Minimum guests</label>
            <input
              className="field font-mono"
              type="number"
              min="1"
              step="1"
              required
              value={draft.minGuests}
              onChange={(e) => update('minGuests', e.target.value)}
              placeholder="30"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Additional service notes</label>
            <textarea
              className="field min-h-[70px]"
              value={draft.additionalInfo}
              onChange={(e) => update('additionalInfo', e.target.value)}
              placeholder="Setup notes, buffet presentation…"
            />
          </div>
        </div>

        <div className="mt-6 border-t border-borderline pt-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">MENU BUILDER</p>
              <h3 className="font-display text-lg font-semibold text-carbon">Included dishes</h3>
            </div>
            <button
              type="button"
              onClick={() => setDraft({ ...draft, menuItems: [...draft.menuItems, emptyMenu()] })}
              className="btn-secondary !min-h-[34px] !rounded-lg !px-3 !text-xs"
            >
              <Plus size={13} /> Add dish
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {draft.menuItems.map((item, index) => (
              <div key={index} className="panel p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="rounded bg-cobalt-soft px-2 py-0.5 font-mono text-[10px] font-bold text-cobalt">
                    ITEM {String(index + 1).padStart(2, '0')}
                  </span>
                  {draft.menuItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          menuItems: draft.menuItems.filter((_, i) => i !== index),
                        })
                      }
                      className="text-xs font-semibold text-danger hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    className="field !min-h-[40px]"
                    required
                    minLength={2}
                    value={item.name}
                    onChange={(e) => updateMenu(index, 'name', e.target.value)}
                    placeholder="Dish name"
                  />
                  <select
                    className="field !min-h-[40px]"
                    value={item.category}
                    onChange={(e) => updateMenu(index, 'category', e.target.value)}
                  >
                    {['Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Side'].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                  <input
                    className="field !min-h-[40px] sm:col-span-2"
                    required
                    minLength={5}
                    value={item.description}
                    onChange={(e) => updateMenu(index, 'description', e.target.value)}
                    placeholder="Short dish description"
                  />
                  <input
                    className="field !min-h-[40px] sm:col-span-2"
                    type="url"
                    value={item.image}
                    onChange={(e) => updateMenu(index, 'image', e.target.value)}
                    placeholder="Image URL (optional)"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse justify-end gap-2 border-t border-borderline pt-4 sm:flex-row">
          <button type="button" onClick={onClose} className="btn-secondary !rounded-lg">
            Cancel
          </button>
          <button disabled={saving} className="btn-primary !rounded-lg">
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish package'} <Check size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
