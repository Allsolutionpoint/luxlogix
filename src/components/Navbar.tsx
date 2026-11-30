'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const accountHref =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'driver'
      ? '/driver/dashboard'
      : user
      ? '/customer/dashboard'
      : '/customer/login';

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/book?mode=truck', label: 'Book a Truck' },
    { href: '/book?mode=load', label: 'Book Loads' },
    { href: '/track', label: 'Track Order' },
    { href: '/network', label: 'Pan India Network' },
    { href: '/contact', label: 'Support' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-4">
        <Link href="/" className="whitespace-nowrap shrink-0 rounded-md">
          <LuxLogixMark />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden xl:flex items-center gap-5 2xl:gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : item.href.startsWith('/book')
                ? false
                : pathname === item.href || pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#017A2B] ${
                  active
                    ? 'text-[#0F1F3D] font-semibold underline decoration-[#01A039] decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href={accountHref}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F1F3D] hover:text-[#017A2B] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-3.5 h-3.5 text-[#01A039]" />
            {user ? 'Dashboard' : 'Sign In'}
          </Link>
          <Link
            href="/book"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] text-xs font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Book Now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-200 text-[#0F1F3D] hover:bg-slate-50"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-3 rounded-xl text-sm font-medium text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#017A2B]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs font-medium">
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4]"
            >
              Pricing &amp; Calculator
            </Link>
            <Link
              href={accountHref}
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4]"
            >
              {user ? 'My Dashboard' : 'Customer Login'}
            </Link>
            <Link
              href="/become-driver"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4]"
            >
              Become a Driver
            </Link>
            <Link
              href="/driver/login"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg bg-slate-50 text-[#0F1F3D] hover:bg-[#F1FAF4]"
            >
              Driver Portal
            </Link>
          </div>
          <Link
            href="/book"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block w-full text-center px-4 py-3.5 text-sm font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl"
          >
            Book Now
          </Link>
        </nav>
      )}
    </header>
  );
}
