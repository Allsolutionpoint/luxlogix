'use client';

import React, { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, User, X } from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';

export function LuxLogixMark({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  const logoImage = (
    <Image
      src="/assets/aistudio/LuxLogix_Green_Tech_Logo_7b395755.png"
      alt="LuxLogix — Loads For All India"
      width={2054}
      height={766}
      priority={!light}
      referrerPolicy="no-referrer"
      className={compact ? 'h-9 w-auto object-contain' : 'h-11 sm:h-12 w-auto object-contain'}
    />
  );

  if (light) {
    return (
      <span className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm shrink-0">
        {logoImage}
      </span>
    );
  }

  return <span className="inline-flex items-center shrink-0">{logoImage}</span>;
}

const NAV_ITEMS = [
  { href: '/', label: 'Home', key: 'home' },
  { href: '/services', label: 'Services', key: 'services' },
  { href: '/book?mode=truck', label: 'Book a Truck', key: 'book-truck' },
  { href: '/book?mode=load', label: 'Book Loads', key: 'book-load' },
  { href: '/track', label: 'Track Order', key: 'track' },
  { href: '/network', label: 'Pan India Network', key: 'network' },
  { href: '/contact', label: 'Support', key: 'support' },
] as const;

function isNavItemActive(key: string, pathname: string, modeParam: string | null): boolean {
  if (key === 'home') return pathname === '/';
  if (key === 'services') return pathname === '/services' || pathname.startsWith('/services/');
  if (key === 'book-truck') return pathname === '/book' && modeParam !== 'load';
  if (key === 'book-load') return pathname === '/book' && modeParam === 'load';
  if (key === 'track') return pathname === '/track';
  if (key === 'network') return pathname === '/network';
  if (key === 'support') return pathname === '/contact';
  return false;
}

function NavbarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const modeParam = searchParams.get('mode');
  const routeKey = `${pathname}?${modeParam ?? ''}`;
  const { user } = useAuth();
  const [openRouteKey, setOpenRouteKey] = useState<string | null>(null);
  const mobileOpen = openRouteKey === routeKey;
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenRouteKey((prev) => {
      const currentlyOpen = prev === routeKey;
      const target = typeof next === 'function' ? next(currentlyOpen) : next;
      return target ? routeKey : null;
    });
  };

  const accountHref =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'driver'
      ? '/driver/dashboard'
      : user
      ? '/customer/dashboard'
      : '/customer/login';

  const accountActive =
    pathname.startsWith('/customer') ||
    pathname.startsWith('/driver') ||
    pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
        <Link
          href="/"
          className="whitespace-nowrap shrink-0 rounded-lg transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99]"
        >
          <LuxLogixMark />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden xl:flex items-center gap-1.5 text-[14px] font-medium tracking-[-0.005em] text-slate-700"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.key, pathname, modeParam);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 px-3 py-2 rounded-lg transition-all duration-150 ${
                  active
                    ? 'text-[#053317] font-semibold bg-[#F1FAF4]'
                    : 'text-slate-700 hover:text-[#017A2B] hover:bg-[#F1FAF4]/60'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-3 right-3 -bottom-0.5 h-[2.5px] rounded-full bg-[#01A039]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            href={accountHref}
            aria-current={accountActive ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[14px] font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 ${
              accountActive
                ? 'bg-[#F1FAF4] text-[#053317] font-semibold border border-[#CBEAD6]'
                : 'text-[#0F1F3D] hover:text-[#017A2B] hover:bg-slate-50'
            }`}
          >
            <User className="w-4 h-4 text-[#01A039]" />
            {user ? 'Dashboard' : 'Sign In'}
          </Link>
          <Link
            href="/book"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[42px] text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0"
          >
            Book Now
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-[#0F1F3D] hover:border-[#01A039] hover:bg-[#F1FAF4]/60 active:scale-[0.96] transition-all duration-150"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5 text-[#017A2B]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            key="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="xl:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-5 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item.key, pathname, modeParam);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] transition-all duration-150 active:scale-[0.99] ${
                      active
                        ? 'bg-[#F1FAF4] text-[#053317] font-semibold border border-[#CBEAD6]'
                        : 'font-medium text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#017A2B]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-[#01A039]" aria-hidden="true" />}
                  </Link>
                );
              })}
              <div className="pt-3 mt-2 border-t border-slate-200 grid grid-cols-2 gap-2.5 text-[14px] font-medium">
                <Link
                  href="/pricing"
                  onClick={() => setMobileOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl transition-colors ${
                    pathname === '/pricing'
                      ? 'bg-[#F1FAF4] text-[#053317] font-semibold border border-[#CBEAD6]'
                      : 'bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#017A2B]'
                  }`}
                >
                  Pricing &amp; Calculator
                </Link>
                <Link
                  href={accountHref}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl transition-colors ${
                    accountActive
                      ? 'bg-[#F1FAF4] text-[#053317] font-semibold border border-[#CBEAD6]'
                      : 'bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#017A2B]'
                  }`}
                >
                  {user ? 'My Dashboard' : 'Customer Login'}
                </Link>
                <Link
                  href="/become-driver"
                  onClick={() => setMobileOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl transition-colors ${
                    pathname === '/become-driver'
                      ? 'bg-[#F1FAF4] text-[#053317] font-semibold border border-[#CBEAD6]'
                      : 'bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#017A2B]'
                  }`}
                >
                  Become a Driver
                </Link>
                <Link
                  href="/driver/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#017A2B] transition-colors"
                >
                  Driver Portal
                </Link>
              </div>
              <Link
                href="/book"
                onClick={() => setMobileOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 w-full text-center px-4 py-3.5 text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl active:scale-[0.98] transition-all duration-150"
              >
                Book Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 h-16 sm:h-[72px]" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}
