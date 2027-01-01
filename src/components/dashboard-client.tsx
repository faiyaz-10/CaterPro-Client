'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CreditCard,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Store,
  Trash2,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { api, formatBDT } from '@/lib/api';
import { BrandLogo } from '@/components/ui/brand-logo';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  BookingDetail,
  BookingsView,
  CategoriesView,
  CustomerExplore,
  EmptyState,
  NotificationFeed,
  Overview,
  PackageEditor,
  PaymentsView,
  ProfileView,
  ReportsView,
  UsersView,
  emptyDraft,
  num,
  str,
} from '@/components/dashboard-views';
import type {
  MenuDraft,
  PackageDraft,
  PaymentSummary,
  Row,
  Tx,
} from '@/components/dashboard-views';
import type { Category, Role, User } from '@/types';

const roleNames: Record<Role, string> = {
  customer: 'Customer Space',
  manager: 'Partner Kitchen',
  admin: 'Admin Control',
};

const navigation: Record<Role, { label: string; icon: typeof LayoutDashboard; path: string }[]> = {
  customer: [
    { label: 'Overview', icon: LayoutDashboard, path: '' },
    { label: 'Explore menus', icon: ShoppingBag, path: 'packages' },
    { label: 'My bookings', icon: CalendarDays, path: 'bookings' },
    { label: 'Payments', icon: CreditCard, path: 'payments' },
    { label: 'Profile', icon: Settings, path: 'profile' },
  ],
  manager: [
    { label: 'Overview', icon: LayoutDashboard, path: '' },
    { label: 'My packages', icon: Package, path: 'packages' },
    { label: 'Booking requests', icon: BookOpen, path: 'bookings' },
    { label: 'Event schedule', icon: CalendarDays, path: 'events' },
    { label: 'Revenue & payouts', icon: Wallet, path: 'payments' },
    { label: 'Business profile', icon: Settings, path: 'profile' },
  ],
  admin: [
    { label: 'Overview', icon: LayoutDashboard, path: '' },
    { label: 'Catering managers', icon: Store, path: 'managers' },
    { label: 'Customers', icon: Users, path: 'customers' },
    { label: 'All packages', icon: Package, path: 'packages' },
    { label: 'Categories', icon: Utensils, path: 'categories' },
    { label: 'All bookings', icon: CalendarDays, path: 'bookings' },
    { label: 'Reported issues', icon: Flag, path: 'reports' },
    { label: 'Transactions', icon: CreditCard, path: 'transactions' },
  ],
};

export function DashboardClient({ role: roleParam, slug = [] }: { role: string; slug?: string[] }) {
  const role = roleParam as Role;
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [monthly, setMonthly] = useState<{ month: string; revenue: number }[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [detail, setDetail] = useState<Row | null>(null);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary>({
    totalReceived: 0,
    successfulTransactions: 0,
    pendingAmount: 0,
    pendingTransactions: 0,
    failedTransactions: 0,
    refundedAmount: 0,
  });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [managerFilter, setManagerFilter] = useState('');
  const [debouncedManagerFilter, setDebouncedManagerFilter] = useState('');
  const [eventDateFilter, setEventDateFilter] = useState('');
  const [saving, setSaving] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [deletePackageId, setDeletePackageId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PackageDraft>(emptyDraft());
  const [profileDraft, setProfileDraft] = useState<Record<string, string>>({});
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryImage, setCategoryImage] = useState('');

  const section = slug[0] || '';
  const detailId = slug[1] || '';
  const base = `/dashboard/${role}`;
  const pageTitle = useMemo(
    () =>
      navigation[role]?.find((entry) => entry.path === section)?.label ||
      (detailId ? 'Booking details' : 'Overview'),
    [role, section, detailId]
  );

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.image]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedManagerFilter(managerFilter), 250);
    return () => clearTimeout(timer);
  }, [managerFilter]);

  useEffect(() => {
    if (!sidebarOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSidebarOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const sessionUser = session.user as unknown as User;
    if (!['customer', 'manager', 'admin'].includes(role) || (sessionUser.role && sessionUser.role !== role)) {
      router.replace('/unauthorized');
      return;
    }
    let active = true;
    api<{ user: User }>('/users/me', { auth: true })
      .then(({ user: fresh }) => {
        if (!active) return;
        if (fresh.role !== role) {
          router.replace('/unauthorized');
          return;
        }
        setUser(fresh);
        setProfileDraft({
          name: fresh.name || '',
          phone: fresh.phone || '',
          address: fresh.address || '',
          image: fresh.image || '',
          businessName: fresh.businessName || '',
          businessDescription: fresh.businessDescription || '',
          businessImage: fresh.businessImage || '',
        });
      })
      .catch(() => {
        if (!active) return;
        toast.error('Your session expired or could not be verified. Please sign in again.');
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      });
    return () => {
      active = false;
    };
  }, [isPending, session, role, router, pathname]);

  const loadPage = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setDetail(null);
    setTransactions([]);
    setPaymentSummary({
      totalReceived: 0,
      successfulTransactions: 0,
      pendingAmount: 0,
      pendingTransactions: 0,
      failedTransactions: 0,
      refundedAmount: 0,
    });
    try {
      if (!section) {
        const res = await api<{
          stats: Record<string, number>;
          recent?: Row[];
          monthlyRevenue?: { month: string; revenue: number }[];
          popularPackages?: Row[];
          statusDistribution?: Row[];
          awaitingPayment?: Row[];
        }>(`/dashboard/${role}`, { auth: true });
        setStats(res.stats || {});
        setMonthly(res.monthlyRevenue || []);
        if (role === 'customer') setRows(res.recent || []);
        else if (role === 'manager') setRows(res.awaitingPayment || []);
        else setRows(res.popularPackages || []);
      } else if (section === 'packages') {
        if (role === 'customer') {
          const res = await api<{ items: Row[] }>('/packages?limit=12', { auth: true });
          setRows(res.items || []);
        } else if (role === 'manager') {
          const res = await api<{ items: Row[] }>(
            `/packages/mine${debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : ''}`,
            { auth: true }
          );
          setRows(res.items || []);
        } else {
          const res = await api<{ items: Row[] }>(
            `/packages/all${debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : ''}`,
            { auth: true }
          );
          setRows(res.items || []);
        }
        if (role !== 'customer') {
          const c = await api<{ items: Category[] }>('/categories', { auth: true });
          setCategories(c.items || []);
        }
      } else if ((section === 'bookings' && !detailId) || section === 'events') {
        const endpoint =
          role === 'customer'
            ? '/bookings/mine'
            : role === 'manager'
              ? '/bookings/manager'
              : '/bookings/all';
        const bookingQuery = new URLSearchParams();
        if (role === 'admin') {
          if (debouncedSearch) bookingQuery.set('search', debouncedSearch);
          if (bookingStatusFilter) bookingQuery.set('status', bookingStatusFilter);
          if (paymentStatusFilter) bookingQuery.set('paymentStatus', paymentStatusFilter);
          if (debouncedManagerFilter) bookingQuery.set('manager', debouncedManagerFilter);
          if (eventDateFilter) bookingQuery.set('eventDate', eventDateFilter);
        }
        const res = await api<{ items: Row[] }>(
          `${endpoint}${bookingQuery.size ? `?${bookingQuery.toString()}` : ''}`,
          { auth: true }
        );
        setRows(
          (res.items || []).filter(
            (row) =>
              section !== 'events' ||
              ['confirmed', 'preparation', 'in_progress', 'completed'].includes(str(row.status))
          )
        );
      } else if (section === 'bookings' && detailId) {
        const res = await api<{ item: Row }>(`/bookings/${detailId}`, { auth: true });
        setDetail(res.item);
      } else if (section === 'payments' || section === 'transactions') {
        const endpoint = role === 'admin' ? '/payments/all' : '/payments/mine';
        const res = await api<{
          items: Tx[];
          summary?: PaymentSummary;
          awaitingBookings?: Row[];
        }>(endpoint, { auth: true });
        setTransactions(res.items || []);
        setPaymentSummary(
          res.summary || {
            totalReceived: 0,
            successfulTransactions: 0,
            pendingAmount: 0,
            pendingTransactions: 0,
            failedTransactions: 0,
            refundedAmount: 0,
          }
        );
        if (role === 'admin') setRows(res.awaitingBookings || []);
        if (role === 'manager') {
          const book = await api<{ items: Row[] }>('/bookings/manager', { auth: true });
          setRows(
            (book.items || []).filter(
              (row) => row.status === 'completed' && row.paymentStatus !== 'paid'
            )
          );
        }
      } else if (section === 'managers' || section === 'customers') {
        const targetRole = section === 'managers' ? 'manager' : 'customer';
        const res = await api<{ items: Row[] }>(
          `/users/admin?role=${targetRole}${debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : ''}`,
          { auth: true }
        );
        setRows(res.items || []);
      } else if (section === 'reports') {
        const res = await api<{ items: Row[] }>('/bookings/reports/all', { auth: true });
        setRows(res.items || []);
      } else if (section === 'categories') {
        const res = await api<{ items: Category[] }>('/categories/all', { auth: true });
        setCategories(res.items || []);
      } else if (section === 'profile') {
        const res = await api<{ user: User }>('/users/me', { auth: true });
        setUser(res.user);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load this dashboard.');
    } finally {
      setLoading(false);
    }
  }, [
    user,
    role,
    section,
    detailId,
    debouncedSearch,
    bookingStatusFilter,
    paymentStatusFilter,
    debouncedManagerFilter,
    eventDateFilter,
  ]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  useEffect(() => {
    const paymentState = new URLSearchParams(window.location.search).get('payment');
    if (!paymentState) return;
    if (paymentState === 'success') {
      toast.success('Payment verified and received. Thank you for booking with CaterPro.');
    } else if (paymentState === 'review') {
      toast.warning('Your payment response was flagged for manual review. Contact support before retrying.');
    } else if (paymentState === 'cancelled') {
      toast.info('Payment was cancelled. You can retry whenever you are ready.');
    } else {
      toast.error('Payment could not be verified or failed. Please try again.');
    }
    router.replace(pathname);
  }, [pathname, router]);

  async function runAction(
    path: string,
    method: 'POST' | 'PATCH' | 'DELETE',
    body?: unknown,
    successMessage?: string
  ) {
    setSaving(true);
    try {
      const res = await api<{ message?: string }>(path, { method, auth: true, body });
      toast.success(res.message || successMessage || 'Changes saved.');
      await loadPage();
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Action could not be completed.');
      return false;
    } finally {
      setSaving(false);
    }
  }

  function openEditor(row?: Row) {
    if (row) {
      setEditingId(str(row.id));
      setDraft({
        name: str(row.name),
        description: str(row.description),
        categoryId: str(row.categoryId),
        image: str(row.image),
        pricePerPerson: String(row.pricePerPerson || ''),
        minGuests: String(row.minGuests || '20'),
        additionalInfo: str(row.additionalInfo),
        status: row.status === 'draft' ? 'draft' : 'published',
        menuItems: (Array.isArray(row.menuItems) ? row.menuItems : []).map((x) => ({
          id: str((x as Row).id),
          name: str((x as Row).name),
          description: str((x as Row).description),
          category: str((x as Row).category, 'Main Course') as MenuDraft['category'],
          image: str((x as Row).image),
        })),
      });
    } else {
      setEditingId(null);
      setDraft(emptyDraft());
    }
    setEditorOpen(true);
  }

  async function savePackage(e: FormEvent) {
    e.preventDefault();
    if (!draft.categoryId) return toast.error('Choose a catering category.');
    if (
      !draft.menuItems.length ||
      draft.menuItems.some((item) => !item.name.trim() || item.description.trim().length < 5)
    ) {
      return toast.error('Complete each menu item or remove the empty row.');
    }
    const body = {
      ...draft,
      pricePerPerson: Number(draft.pricePerPerson),
      minGuests: Number(draft.minGuests),
      menuItems: draft.menuItems.map((item) => ({
        ...item,
        id: item.id || crypto.randomUUID(),
      })),
    };
    setSaving(true);
    try {
      const response = await api<{ message?: string }>(
        editingId ? `/packages/${editingId}` : '/packages',
        { method: editingId ? 'PATCH' : 'POST', auth: true, body }
      );
      toast.success(response.message || 'Package saved.');
      setEditorOpen(false);
      await loadPage();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Package could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  async function updateProfile(e: FormEvent) {
    e.preventDefault();
    const allowed =
      role === 'manager'
        ? profileDraft
        : {
            name: profileDraft.name,
            phone: profileDraft.phone,
            address: profileDraft.address,
            image: profileDraft.image,
          };
    await runAction('/users/me', 'PATCH', allowed, 'Profile updated.');
  }

  async function checkout(bookingId: string) {
    setSaving(true);
    try {
      const result = await api<{ url: string }>('/payments/checkout/' + bookingId, {
        method: 'POST',
        auth: true,
        body: {},
      });
      if (!result.url) throw new Error('Checkout link was not returned.');
      window.location.assign(result.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not start payment.');
      setSaving(false);
    }
  }

  if (!['customer', 'manager', 'admin'].includes(role)) {
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="display-title text-3xl">Unknown dashboard</h1>
        <Link href="/" className="btn-primary mt-6">
          Return home
        </Link>
      </div>
    );
  }

  if (
    isPending ||
    !user ||
    (loading && !rows.length && !Object.keys(stats).length && !detail)
  ) {
    return (
      <div className="container-shell grid min-h-[75vh] place-items-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-emeraldbrand border-t-transparent" />
          <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-wider text-sage">
            Opening workspace…
          </p>
        </div>
      </div>
    );
  }

  const userInitial = user.name?.slice(0, 1).toUpperCase() || 'C';
  const dashboardName = roleNames[role];

  return (
    <div className="min-h-[82vh] bg-porcelain px-2 pb-6 pt-3 sm:px-4">
      <div className="mx-auto flex max-w-[1400px] items-start gap-4">
        {/* Light Enterprise SaaS Sidebar */}
        <aside
          className={`fixed inset-y-3 left-3 z-[55] flex w-[258px] flex-col rounded-2xl border border-neutralwarm bg-white text-charcoal shadow-elevated transition-transform duration-300 lg:sticky lg:top-[88px] lg:z-20 lg:h-[calc(100vh-106px)] lg:translate-x-0 lg:shadow-card ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-[120%]'
          }`}
        >
          <div className="flex items-center justify-between border-b border-neutralwarm px-5 py-4 lg:hidden">
            <BrandLogo compact />
            <button
              type="button"
              className="grid h-8 w-8 place-items-center rounded-full border border-neutralwarm"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <X size={15} />
            </button>
          </div>

          <div className="border-b border-neutralwarm p-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sagebg px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-wider text-forest">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              {dashboardName}
            </span>
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-neutralwarm bg-ivory p-2.5">
              {user.image && !avatarFailed ? (
                <img
                  src={user.image}
                  alt={user.name}
                  onError={() => setAvatarFailed(true)}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-ivory">
                  {userInitial}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-charcoal">{user.name}</p>
                <p className="truncate font-mono text-[10px] capitalize text-mutedcopy">{role}</p>
              </div>
            </div>
          </div>

          <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
            {navigation[role].map((entry) => {
              const active = section === entry.path && !detailId;
              return (
                <Link
                  key={entry.path}
                  href={`${base}${entry.path ? `/${entry.path}` : ''}`}
                  onClick={() => setSidebarOpen(false)}
                  className={`relative flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors ${
                    active ? 'text-ivory' : 'text-slatecopy hover:bg-sagebg hover:text-forest'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="rail-active-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-forest shadow-xs"
                    />
                  )}
                  <entry.icon size={15} className={active ? 'text-apricot' : 'text-mutedcopy'} />
                  {entry.label}
                </Link>
              );
            })}
          </nav>

          <div className="space-y-1 border-t border-neutralwarm p-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slatecopy transition hover:bg-ivory hover:text-charcoal"
            >
              <ArrowLeft size={14} /> Back to website
            </Link>
            <button
              type="button"
              onClick={async () => {
                try {
                  await authClient.signOut();
                  toast.success('You have been signed out.');
                  router.replace('/');
                  router.refresh();
                } catch {
                  toast.error('Could not sign out. Please try again.');
                }
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-danger transition hover:bg-danger-soft"
            >
              <LogOut size={14} /> Log out
            </button>
          </div>
        </aside>

        <AnimatePresence>
          {sidebarOpen && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-label="Close sidebar"
              className="fixed inset-0 z-40 bg-nocturne/45 backdrop-blur-xs lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Main Workspace Column */}
        <main className="min-w-0 flex-1 space-y-5">
          {/* Floating White Pill Subheader */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-wire bg-white px-5 py-3.5 shadow-card">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-wire bg-porcelain lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={16} />
              </button>
              <div>
                <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-sage">
                  {dashboardName}
                </p>
                <h1 className="font-display text-xl font-semibold leading-tight text-charcoal">
                  {detailId ? 'Booking details' : pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {role === 'manager' && section === 'packages' && (
                <button
                  onClick={() => openEditor()}
                  className="btn-primary !min-h-[36px] !px-4 !text-xs"
                >
                  <Plus size={13} /> New package
                </button>
              )}
              <span className="hidden rounded-full bg-emeraldbrand-soft px-3 py-1 font-mono text-[10px] font-bold uppercase text-emeraldbrand sm:inline">
                {role}
              </span>
            </div>
          </div>

          <div className="pb-6">
            {role !== 'admin' && <NotificationFeed key={user.id} role={role} />}

            {!section ? (
              <Overview
                role={role}
                stats={stats}
                rows={rows}
                monthly={monthly}
                onNavigate={(path) => router.push(`${base}/${path}`)}
              />
            ) : null}

            {section === 'packages' && (
              <>
                {role === 'customer' ? (
                  <CustomerExplore />
                ) : (
                  <>
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="eyebrow">
                          {role === 'manager' ? 'MENU STUDIO' : 'INVENTORY'}
                        </p>
                        <h2 className="display-title mt-1 text-3xl text-charcoal">
                          {role === 'manager' ? 'My packages' : 'All packages'}
                        </h2>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {role === 'admin' && (
                          <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="field !min-h-[40px] !w-[220px]"
                            placeholder="Search packages…"
                          />
                        )}
                        {role === 'manager' && (
                          <button
                            onClick={() => openEditor()}
                            className="btn-primary !min-h-[40px] !text-xs"
                          >
                            <Plus size={14} /> Create package
                          </button>
                        )}
                      </div>
                    </div>

                    {rows.length ? (
                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {rows.map((row) => (
                          <div key={str(row.id)} className="panel overflow-hidden">
                            <div className="relative h-40 bg-pebble">
                              <img
                                src={str(row.image)}
                                alt={str(row.name)}
                                onError={(event) => {
                                  event.currentTarget.src =
                                    'https://images.unsplash.com/photo-1555244162-803834f70033?w=700';
                                }}
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute right-3 top-3">
                                <StatusBadge value={str(row.status, 'published')} />
                              </div>
                            </div>
                            <div className="p-4">
                              <p className="font-mono text-[10px] font-bold uppercase text-emeraldbrand">
                                {str(row.categoryName)}
                              </p>
                              <h3 className="mt-0.5 font-display text-lg font-semibold text-charcoal">
                                {str(row.name)}
                              </h3>
                              <p className="mt-1.5 line-clamp-2 min-h-[36px] text-xs leading-5 text-sage">
                                {str(row.description)}
                              </p>
                              <div className="ticket-divider mt-3.5 flex items-center justify-between pt-3">
                                <span className="font-mono text-xs font-bold tabular-nums text-charcoal">
                                  {formatBDT(num(row.pricePerPerson))}
                                  <small className="ml-1 font-sans font-normal text-sage">
                                    / guest
                                  </small>
                                </span>
                                <span className="font-mono text-[11px] text-sage">
                                  {num(row.minGuests)}+
                                </span>
                              </div>
                              <div className="mt-3.5 flex flex-wrap gap-2">
                                {role === 'manager' ? (
                                  <>
                                    <button
                                      onClick={() => openEditor(row)}
                                      className="btn-secondary !min-h-[36px] flex-1 !px-3 !text-[11px]"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeletePackageId(str(row.id))}
                                      className="grid h-[36px] w-9 place-items-center rounded-full border border-wire text-danger hover:bg-danger-soft"
                                      aria-label="Delete package"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      onClick={() => openEditor(row)}
                                      className="btn-secondary !min-h-[36px] !px-3 !text-[11px]"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() =>
                                        void runAction(
                                          `/packages/${str(row.id)}/visibility`,
                                          'PATCH',
                                          { status: row.status === 'published' ? 'draft' : 'published' }
                                        )
                                      }
                                      className="btn-secondary !min-h-[36px] flex-1 !px-3 !text-[11px]"
                                    >
                                      {row.status === 'published' ? 'Hide' : 'Publish'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeletePackageId(str(row.id))}
                                      className="grid h-[36px] w-9 place-items-center rounded-full border border-wire text-danger hover:bg-danger-soft"
                                      aria-label="Delete package"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                    <Link
                                      href={`/packages/${str(row.id)}`}
                                      className="grid h-[36px] w-9 place-items-center rounded-full border border-wire bg-white hover:border-emeraldbrand"
                                      aria-label="View public package"
                                    >
                                      <ArrowUpRight size={13} />
                                    </Link>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        title="No packages yet"
                        text="Create your first fixed-price menu package."
                        action={
                          role === 'manager' ? (
                            <button className="btn-primary" onClick={() => openEditor()}>
                              <Plus size={14} /> Create package
                            </button>
                          ) : undefined
                        }
                      />
                    )}
                  </>
                )}
              </>
            )}

            {(section === 'bookings' || section === 'events') && !detailId && (
              <BookingsView
                role={role}
                rows={rows}
                onAction={runAction}
                saving={saving}
                onSearch={setSearch}
                bookingStatus={bookingStatusFilter}
                setBookingStatus={setBookingStatusFilter}
                paymentStatus={paymentStatusFilter}
                setPaymentStatus={setPaymentStatusFilter}
                manager={managerFilter}
                setManager={setManagerFilter}
                eventDate={eventDateFilter}
                setEventDate={setEventDateFilter}
              />
            )}

            {section === 'bookings' && detailId && detail && (
              <BookingDetail
                role={role}
                detail={detail}
                saving={saving}
                onAction={runAction}
                onCheckout={checkout}
                onBack={() => router.push(`${base}/bookings`)}
              />
            )}

            {section === 'bookings' && detailId && !detail && !loading && (
              <EmptyState
                title="Booking unavailable"
                text="This booking could not be loaded or you lack access."
                action={
                  <button
                    className="btn-primary"
                    onClick={() => router.push(`${base}/bookings`)}
                  >
                    Back to bookings
                  </button>
                }
              />
            )}

            {(section === 'payments' || section === 'transactions') && (
              <PaymentsView
                role={role}
                transactions={transactions}
                summary={paymentSummary}
                awaiting={rows}
              />
            )}

            {(section === 'managers' || section === 'customers') && (
              <UsersView
                section={section}
                rows={rows}
                search={search}
                setSearch={setSearch}
                onAction={runAction}
                saving={saving}
                onReload={loadPage}
              />
            )}

            {section === 'reports' && role === 'admin' && (
              <ReportsView rows={rows} onAction={runAction} saving={saving} />
            )}

            {section === 'categories' && (
              <CategoriesView
                categories={categories}
                name={categoryName}
                setName={setCategoryName}
                description={categoryDescription}
                setDescription={setCategoryDescription}
                image={categoryImage}
                setImage={setCategoryImage}
                onAction={runAction}
                saving={saving}
                onReload={loadPage}
              />
            )}

            {section === 'profile' && (
              <ProfileView
                role={role}
                draft={profileDraft}
                setDraft={setProfileDraft}
                onSubmit={updateProfile}
                saving={saving}
              />
            )}
          </div>
        </main>
      </div>

      {editorOpen && (
        <PackageEditor
          draft={draft}
          setDraft={setDraft}
          categories={categories}
          editing={Boolean(editingId)}
          saving={saving}
          onClose={() => setEditorOpen(false)}
          onSubmit={savePackage}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletePackageId)}
        title="Delete or archive package?"
        message="Packages with existing booking history will be archived safely. Packages without bookings will be permanently removed."
        confirmLabel="Confirm"
        busy={saving}
        onCancel={() => setDeletePackageId(null)}
        onConfirm={() => {
          if (!deletePackageId) return;
          const id = deletePackageId;
          void runAction(`/packages/${id}`, 'DELETE').then(() => setDeletePackageId(null));
        }}
      />
    </div>
  );
}
