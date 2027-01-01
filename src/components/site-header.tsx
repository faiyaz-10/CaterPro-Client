'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import type { Role, User } from '@/types';
import { BrandLogo } from '@/components/ui/brand-logo';

const links = [
  { href: '/', label: 'Home' },
  { href: '/packages', label: 'Catering Services' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
];

const VALID_ROLES: Role[] = ['customer', 'manager', 'admin'];

function getSafeRole(value: string | undefined): Role {
  return value && VALID_ROLES.includes(value as Role) ? (value as Role) : 'customer';
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as unknown as User | undefined;
  const userRole = getSafeRole(user?.role);
  const dashboardHref = user ? `/dashboard/${userRole}` : '/login';

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.image]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  async function logout() {
    try {
      await authClient.signOut();
      toast.success('You have been signed out.');
      setProfileOpen(false);
      setOpen(false);
      router.push('/');
      router.refresh();
    } catch {
      toast.error('Could not sign out. Please try again.');
    }
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-neutralwarm bg-ivory/95 shadow-xs backdrop-blur-md'
          : 'border-neutralwarm/80 bg-ivory/90 backdrop-blur-sm'
      }`}
    >
      <div className="container-shell flex h-[74px] items-center justify-between gap-6">
        <BrandLogo onClick={() => setOpen(false)} />

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`relative px-4 py-6 text-[13px] font-semibold transition-colors ${
                  active ? 'text-forest' : 'text-slatecopy hover:text-charcoal'
                }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="nav-editorial-line"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-terracotta"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isPending ? (
            <div
              aria-hidden="true"
              className="h-10 w-36 animate-pulse rounded-full border border-neutralwarm bg-linen"
            />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex h-10 items-center gap-2.5 rounded-full border border-neutralwarm bg-white py-1 pl-1 pr-3.5 text-left transition hover:border-forest/40"
              >
                {user.image && !avatarFailed ? (
                  <img
                    src={user.image}
                    alt={user.name || 'Account avatar'}
                    onError={() => setAvatarFailed(true)}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-bold text-ivory">
                    {user.name?.slice(0, 1).toUpperCase() || 'C'}
                  </span>
                )}
                <div className="leading-tight">
                  <span className="block max-w-[115px] truncate text-xs font-bold text-charcoal">
                    {user.name}
                  </span>
                  <span className="block text-[9.5px] font-bold uppercase tracking-wider text-terracotta">
                    {userRole}
                  </span>
                </div>
                <ChevronDown
                  size={13}
                  className={`text-mutedcopy transition-transform ${profileOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-neutralwarm bg-white p-1.5 shadow-elevated"
                  >
                    <div className="mb-1 rounded-xl bg-ivory px-3 py-2.5">
                      <p className="truncate text-xs font-bold text-charcoal">{user.name}</p>
                      <p className="truncate text-[11px] text-mutedcopy">{user.email}</p>
                    </div>
                    <Link
                      role="menuitem"
                      href={dashboardHref}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-sagebg hover:text-forest"
                    >
                      <LayoutDashboard size={14} className="text-forest" /> Dashboard
                    </Link>
                    <Link
                      role="menuitem"
                      href={`${dashboardHref}/profile`}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-ivory"
                    >
                      <Settings size={14} className="text-mutedcopy" /> Profile settings
                    </Link>
                    <div className="my-1 border-t border-neutralwarm" />
                    <button
                      role="menuitem"
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-danger transition hover:bg-danger-soft"
                    >
                      <LogOut size={14} /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-[13px] font-semibold text-charcoal transition hover:bg-sagebg"
              >
                Login
              </Link>
              <Link href="/register" className="btn-primary !min-h-[40px] !px-5 !text-xs">
                Register
                <ArrowUpRight size={13} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-neutralwarm bg-white text-charcoal lg:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-neutralwarm bg-white lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="container-shell grid gap-1 py-4">
              {links.map((link) => {
                const active =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname === link.href || pathname?.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      active ? 'bg-forest text-ivory' : 'text-charcoal hover:bg-ivory'
                    }`}
                  >
                    {link.label}
                    <ArrowUpRight size={14} className={active ? 'text-apricot' : 'text-mutedcopy'} />
                  </Link>
                );
              })}
              <div className="my-2 border-t border-neutralwarm" />
              {isPending ? (
                <div
                  aria-hidden="true"
                  className="h-12 animate-pulse rounded-xl border border-neutralwarm bg-linen"
                />
              ) : user ? (
                <>
                  <div className="mb-1 flex items-center gap-3 rounded-xl bg-ivory px-3.5 py-2.5">
                    {user.image && !avatarFailed ? (
                      <img
                        src={user.image}
                        alt={user.name || 'Account avatar'}
                        onError={() => setAvatarFailed(true)}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-ivory">
                        {user.name?.slice(0, 1).toUpperCase() || 'C'}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-charcoal">{user.name}</p>
                      <p className="truncate text-[10.5px] font-semibold uppercase tracking-wider text-terracotta">
                        {userRole}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl bg-sagebg px-4 py-3 text-sm font-bold text-forest"
                  >
                    <LayoutDashboard size={15} /> Open Dashboard
                  </Link>
                  <Link
                    href={`${dashboardHref}/profile`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-charcoal hover:bg-ivory"
                  >
                    <Settings size={15} className="text-mutedcopy" /> Profile settings
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm font-bold text-danger hover:bg-danger-soft"
                  >
                    <LogOut size={15} /> Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href="/login" onClick={() => setOpen(false)} className="btn-secondary !min-h-[42px]">
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn-primary !min-h-[42px]">
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
