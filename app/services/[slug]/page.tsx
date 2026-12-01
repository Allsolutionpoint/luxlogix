import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ShieldCheck, Truck } from 'lucide-react';
import { BRAND, LOGISTICS_SERVICES, VEHICLE_CATEGORIES } from '@/src/lib/constants.ts';

export function generateStaticParams() {
  return LOGISTICS_SERVICES.map((s) => ({ slug: s.slug }));
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = LOGISTICS_SERVICES.find((s) => s.slug === slug);
  if (!service) notFound();

  const matchingVehicles = VEHICLE_CATEGORIES.filter((v) =>
    service.recommendedVehicles.includes(v.category)
  );

  return (
    <div className="bg-white py-14 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 hover:text-[#017A2B] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Logistics Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-slate-200 pb-10">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-slate-500">
                <span className="text-[#017A2B] font-semibold">{service.category}</span>
                <span aria-hidden="true">·</span>
                <span>{service.transitSla}</span>
              </div>
              <h1 className="text-[30px] sm:text-[38px] lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">{service.title}</h1>
              <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">{service.description}</p>
            </div>

            <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <p className="text-[12px] font-medium text-slate-500">Published Starting Tariff</p>
                <p className="text-[22px] sm:text-[24px] font-bold font-heading text-[#0F1F3D] tabular-nums mt-1">{service.startingRateLabel}</p>
              </div>
              <Link
                href={`/book?service=${service.slug}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
              >
                Book {service.shortTitle}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="w-full inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-[14px] font-semibold text-[#0F1F3D] border border-slate-300 bg-white hover:border-[#01A039] hover:bg-[#F1FAF4]/50 hover:text-[#053317] rounded-xl active:scale-[0.98] transition-all duration-150"
              >
                Open Full Rate Calculator
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] inline-flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#01A039]" />
              Operational Benefits
            </h2>
            <ul className="space-y-3 text-[15px] font-normal text-slate-700 leading-[1.6]">
              {service.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] inline-flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#01A039]" />
              Pricing &amp; Commercial Use Cases
            </h2>
            <ul className="space-y-3 text-[15px] font-normal text-slate-700 leading-[1.6]">
              {service.pricingNotes.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F1F3D] mt-1 shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4 border-t border-slate-100">
              <p className="text-[12px] font-medium text-slate-500 mb-2.5">Common Cargo Profiles</p>
              <div className="flex flex-wrap gap-2 text-[12px] text-slate-700 font-medium">
                {service.useCases.map((u) => (
                  <span key={u} className="px-3 py-1 bg-slate-100 rounded-md">
                    {u}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-[23px] sm:text-[26px] lg:text-[32px] font-semibold tracking-[-0.02em] text-[#0F1F3D] inline-flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#01A039]" />
            Compatible Fleet Vehicles
          </h2>
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-[15px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-[12px] text-slate-600">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Vehicle Category</th>
                  <th className="py-3.5 px-4 font-semibold">Max Capacity</th>
                  <th className="py-3.5 px-4 font-semibold">Volume / Deck</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Base Fare</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Per km</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {matchingVehicles.map((v) => (
                  <tr key={v.category} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-semibold text-[#0F1F3D]">{v.category}</td>
                    <td className="py-3.5 px-4 tabular-nums">{v.capacityKg.toLocaleString('en-IN')} kg</td>
                    <td className="py-3.5 px-4 text-slate-600">{v.dimensionsFt} ({v.volumeCft} cft)</td>
                    <td className="py-3.5 px-4 tabular-nums text-right">₹{v.baseFareInr.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4 tabular-nums text-right">₹{v.perKmInr}/km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#0F1F3D] to-[#1A3260] text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em]">Need a custom lane contract for {service.title}?</h3>
            <p className="text-[15px] font-normal text-slate-200 leading-[1.6]">
              Call {BRAND.phone} or book your single trip online with instant GST invoicing.
            </p>
          </div>
          <Link
            href={`/book?service=${service.slug}`}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
          >
            Book Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
