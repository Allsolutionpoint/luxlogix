'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LOGISTICS_SERVICES } from '@/src/lib/constants.ts';

const CATEGORIES = ['All', 'Freight', 'Express & Parcel', 'Enterprise', 'Infrastructure'] as const;

export default function ServicesPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered =
    filter === 'All'
      ? LOGISTICS_SERVICES
      : LOGISTICS_SERVICES.filter((s) => s.category === filter);

  return (
    <div className="bg-white py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">All India Logistics Solutions</p>
            <h1 className="text-[30px] sm:text-[38px] lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">
              12 Specialized Freight &amp; Delivery Services
            </h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
              Dedicated full-truck corridors, consolidated part-load cargo, express parcels, warehousing, and interstate commercial logistics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-100 rounded-xl self-start">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 text-[14px] font-semibold rounded-lg active:scale-[0.98] transition-all duration-150 whitespace-nowrap ${
                  filter === cat
                    ? 'bg-[#01A039] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#053317] hover:bg-[#F1FAF4]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((svc, idx) => (
            <div
              key={svc.slug}
              className="border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between bg-white hover:border-[#01A039] hover:shadow-md transition-all duration-150 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-[12px] font-medium text-slate-500 mb-3">
                  <span className="text-[#017A2B] font-semibold tabular-nums">{String(idx + 1).padStart(2, '0')} · {svc.category}</span>
                  <span>{svc.transitSla}</span>
                </div>
                <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] leading-[1.3]">{svc.title}</h2>
                <p className="text-[15px] font-normal text-slate-600 mt-2.5 leading-[1.65]">{svc.description}</p>

                <ul className="mt-4 space-y-2 text-[14px] font-normal text-slate-700 leading-[1.55]">
                  {svc.benefits.slice(0, 3).map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-[14px] font-semibold text-[#0F1F3D] tabular-nums">{svc.startingRateLabel}</span>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/services/${svc.slug}`}
                    className="text-[14px] font-semibold text-[#0F1F3D] hover:text-[#017A2B] whitespace-nowrap"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`/book?service=${svc.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                  >
                    Book Now <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
