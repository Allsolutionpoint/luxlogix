import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Truck } from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';

export default function AboutPage() {
  return (
    <div className="bg-white text-[#0F1F3D] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">About LuxLogix · {BRAND.tagline}</p>
            <h1 className="text-[30px] sm:text-[38px] lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">
              Your Load, Our Commitment Across All India
            </h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
              LuxLogix is a technology-driven Indian logistics and commercial goods transport platform connecting shippers, manufacturers, D2C brands, and verified commercial fleet drivers across 28 States and 8 Union Territories.
            </p>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
              Built around transparent per-kilometer pricing, consent-based real-time route visibility, and strict driver KYC verification, we deliver everything from urgent intra-city two-wheeler parcels to 22-foot closed-body interstate container loads.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150"
              >
                Book a Shipment <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/become-driver"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] border border-slate-300 hover:border-[#01A039] hover:bg-[#F1FAF4]/50 hover:text-[#053317] rounded-xl active:scale-[0.98] transition-all duration-150"
              >
                Join Our Fleet
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="col-span-2 relative h-56 rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <Image
                src="/assets/aistudio/LuxLogix_Truck_on_the_Expressway__1__975c5df9.png"
                alt="LuxLogix branded container truck on Indian expressway"
                fill
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative h-44 rounded-xl overflow-hidden border border-slate-200">
              <Image
                src="/assets/aistudio/LuxLogix_Warehouse_Sorting_Hub_38009d6e.png"
                alt="LuxLogix sorting and warehousing hub"
                fill
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative h-44 rounded-xl overflow-hidden border border-slate-200">
              <Image
                src="/assets/aistudio/LuxLogix_Warehouse_Loading_Team_02c67609.png"
                alt="LuxLogix warehouse loading team and delivery van"
                fill
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* Core Standards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Verified Fleet & Driver KYC',
              desc: 'Every onboarded driver submits valid Driving Licence, Vehicle Registration Certificate, and identity reference before receiving load assignments.',
            },
            {
              icon: Truck,
              title: '12 Commercial Vehicle Tiers',
              desc: 'Right-sized capacity from 20 kg Two Wheelers up to 25-ton Heavy Commercial Vehicles to eliminate wasted freight spend.',
            },
            {
              icon: Globe2,
              title: '24x7 Pan-India Control Tower',
              desc: 'Dedicated operations team monitoring sorting hub scans, express SLAs, and customer support escalations on 9354891393.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="border border-slate-200 rounded-2xl p-6 sm:p-7 bg-slate-50 space-y-3">
                <Icon className="w-6 h-6 text-[#01A039]" />
                <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] leading-[1.3]">{item.title}</h2>
                <p className="text-[15px] font-normal text-slate-600 leading-[1.65]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Highway Operations Strip */}
        <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200">
          <Image
            src="/assets/aistudio/LuxLogix_Truck_on_the_Expressway_d1118baa.png"
            alt="LuxLogix interstate highway freight transit"
            fill
            className="object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-[#0F1F3D]/80 flex flex-col justify-center p-8 sm:p-12 text-white space-y-4">
            <h2 className="text-[23px] sm:text-[28px] lg:text-[34px] font-semibold tracking-[-0.02em] leading-[1.2]">Safety, Compliance &amp; Accountability</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[15px] font-normal text-slate-200 max-w-3xl">
              <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> Transparent upfront GST billing</li>
              <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> Consent-gated live GPS route sharing</li>
              <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> Photo Proof of Delivery (POD)</li>
              <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> Integrated Razorpay UPI, Card &amp; COD support</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
