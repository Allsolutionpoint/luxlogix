import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeIndianRupee,
  Clock,
  Headphones,
  Mail,
  MessageCircle,
  Package,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  BRAND,
  INDIAN_STATES_AND_UTS,
  LOGISTICS_SERVICES,
  SHIPMENT_STATUS_STAGES,
  VEHICLE_CATEGORIES,
} from '@/src/lib/constants.ts';
import {
  FaqAccordion,
  HeroTrackCard,
  HomeContactForm,
  PartnerInquiryForm,
  PincodeQuickChecker,
} from '@/src/components/HomepageSections.tsx';

export default function HomePage() {
  const featuredServices = LOGISTICS_SERVICES.slice(0, 6);

  return (
    <div className="bg-white text-[#0F1F3D]">
      {/* 1. CLEAN CUSTOMER-FIRST HERO + 3 LARGE ACTION CARDS */}
      <section className="relative bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-slate-600">
                <span className="text-[#017A2B] font-medium">All India Transport &amp; Freight</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#053317] font-medium">{BRAND.subTagline}</span>
              </div>

              <h1 className="text-[34px] sm:text-[42px] lg:text-[60px] font-extrabold tracking-[-0.025em] text-[#0F1F3D] leading-[1.08] max-w-2xl [text-wrap:balance]">
                Moving India Forward, One Delivery at a Time.
              </h1>

              <p className="text-[15px] sm:text-[16px] lg:text-[17px] font-normal text-slate-600 leading-[1.65] max-w-xl">
                Fast, Safe &amp; Affordable Logistics Solutions Across India.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/book?mode=truck"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                >
                  Book a Truck
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] bg-white border border-slate-300 hover:border-[#01A039] hover:bg-[#F1FAF4]/50 hover:text-[#053317] rounded-xl active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                >
                  Calculate Freight Price
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 relative h-60 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 bg-[#0F1F3D]">
                <Image
                  src="/assets/aistudio/LuxLogix_Truck_on_the_Expressway_d1118baa.png"
                  alt="LuxLogix heavy transport truck operating across Indian expressways"
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D]/85 via-[#0F1F3D]/20 to-transparent flex items-end p-5">
                  <p className="text-xs sm:text-[13px] font-medium text-white leading-snug">
                    Dedicated FTL Trucks · Consolidated PTL Loads · Door-to-Door Parcels
                  </p>
                </div>
              </div>
              <div className="relative h-44 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 bg-white">
                <Image
                  src="/assets/aistudio/LuxLogix_Truck_on_the_Expressway__1__975c5df9.png"
                  alt="LuxLogix container fleet truck on expressway"
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          {/* Three Large Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm hover:border-[#01A039] hover:shadow-md transition-all duration-150">
              <div className="space-y-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#F1FAF4] text-[#01A039] border border-[#CBEAD6] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F1F3D]">Book a Truck</h2>
                  <p className="text-[15px] font-normal text-slate-600 mt-2 leading-[1.6]">
                    Book transport for your goods easily. Choose from Two-Wheelers to 22-Foot Containers.
                  </p>
                </div>
              </div>
              <Link
                href="/book?mode=truck"
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
              >
                Book a Truck
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm hover:border-[#0F1F3D] hover:shadow-md transition-all duration-150">
              <div className="space-y-3.5">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0F1F3D] border border-slate-200 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F1F3D]">Book a Load</h2>
                  <p className="text-[15px] font-normal text-slate-600 mt-2 leading-[1.6]">
                    Post your load and connect with verified transporters for FTL, PTL, and commercial cargo.
                  </p>
                </div>
              </div>
              <Link
                href="/book?mode=load"
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
              >
                Post Your Load
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <HeroTrackCard />
          </div>
        </div>
      </section>

      {/* 2. PAN INDIA SERVICE CHECKER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <PincodeQuickChecker />
      </section>

      {/* 3. CUSTOMER TRUST SECTION (GENUINE SYSTEM CAPABILITIES ONLY) */}
      <section className="bg-gradient-to-br from-[#0F1F3D] to-[#1A3260] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[12px] font-semibold text-[#4ADE80]">Why Ship With LuxLogix</p>
              <h2 className="text-[25px] sm:text-[28px] lg:text-[36px] font-semibold tracking-[-0.02em] leading-[1.2] text-white [text-wrap:balance]">
                Built for Clarity, Safety &amp; Reliable Transit Across India
              </h2>
            </div>

            {/* Genuine architectural facts strictly from system configuration */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-left border-t lg:border-t-0 pt-5 lg:pt-0 border-white/15">
              <div>
                <p className="font-heading text-[26px] sm:text-[32px] font-bold tabular-nums tracking-[-0.02em] text-[#4ADE80]">{VEHICLE_CATEGORIES.length}</p>
                <p className="text-[12px] font-medium text-slate-300 mt-1">Vehicle Categories</p>
              </div>
              <div>
                <p className="font-heading text-[26px] sm:text-[32px] font-bold tabular-nums tracking-[-0.02em] text-white">{INDIAN_STATES_AND_UTS.length}</p>
                <p className="text-[12px] font-medium text-slate-300 mt-1">States &amp; UTs Served</p>
              </div>
              <div>
                <p className="font-heading text-[26px] sm:text-[32px] font-bold tabular-nums tracking-[-0.02em] text-white">{SHIPMENT_STATUS_STAGES.length}</p>
                <p className="text-[12px] font-medium text-slate-300 mt-1">Tracking Checkpoints</p>
              </div>
              <div>
                <p className="font-heading text-[26px] sm:text-[32px] font-bold tabular-nums tracking-[-0.02em] text-[#4ADE80]">24/7</p>
                <p className="text-[12px] font-medium text-slate-300 mt-1">Dispatch Desk</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Safe & Secure Delivery',
                desc: 'Tamper-evident consignment tracking, verified vehicle bays, and optional 1.5% transit insurance.',
              },
              {
                icon: Clock,
                title: 'On-Time Transportation',
                desc: 'Direct FTL corridors and scheduled regional hub dispatches designed around clear transit timelines.',
              },
              {
                icon: BadgeIndianRupee,
                title: 'Affordable Pricing',
                desc: 'See exact base fare, distance rate, volumetric weight, and 18% GST before confirming your order.',
              },
              {
                icon: UserCheck,
                title: 'Verified Drivers',
                desc: 'Every fleet driver submits Driving Licence, Vehicle Registration (RC), and ID verification prior to approval.',
              },
              {
                icon: PackageCheck,
                title: 'Shipment Tracking',
                desc: 'Track milestones from booking to delivery with Google Maps visibility when active driver GPS is shared.',
              },
              {
                icon: Headphones,
                title: 'Dedicated Customer Support',
                desc: `Reach our pan-India dispatch team anytime on ${BRAND.phone}, WhatsApp, or online ticket desk.`,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/5 border border-white/15 rounded-2xl p-6 space-y-3 hover:bg-white/10 hover:border-white/25 transition-colors"
                >
                  <Icon className="w-5 h-5 text-[#4ADE80]" />
                  <h3 className="text-[18px] sm:text-[19px] font-semibold tracking-[-0.015em] leading-[1.3] text-white">{item.title}</h3>
                  <p className="text-[15px] font-normal text-slate-300 leading-[1.6]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CORE LOGISTICS SERVICES + HUB PHOTOGRAPHY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-[12px] font-medium text-[#017A2B]">Transport Solutions</p>
            <h2 className="text-[25px] sm:text-[28px] lg:text-[36px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">
              Logistics Services Tailored for Every Load
            </h2>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.6]">
              From single urgent parcels to 25-ton heavy commercial machinery across India.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-[14px] sm:text-[15px] font-semibold text-[#017A2B] hover:text-[#053317] hover:underline whitespace-nowrap"
          >
            Explore All {LOGISTICS_SERVICES.length} Services <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredServices.map((svc, idx) => (
            <Link
              key={svc.slug}
              href={`/services/${svc.slug}`}
              className="group border border-slate-200 rounded-2xl p-6 sm:p-7 hover:border-[#01A039] transition-colors bg-white flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-slate-500 mb-3">
                  <span className="text-[#017A2B] font-medium tabular-nums">{String(idx + 1).padStart(2, '0')} · {svc.category}</span>
                  <span>{svc.transitSla}</span>
                </div>
                <h3 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F1F3D] group-hover:text-[#017A2B] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-[15px] font-normal text-slate-600 mt-2.5 leading-[1.6]">{svc.summary}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[13px] sm:text-[14px] font-medium">
                <span className="font-semibold text-[#0F1F3D] tabular-nums">{svc.startingRateLabel}</span>
                <span className="text-[#017A2B] font-semibold inline-flex items-center gap-1">
                  Book or Learn More <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200">
            <Image
              src="/assets/aistudio/LuxLogix_Warehouse_Sorting_Hub_38009d6e.png"
              alt="LuxLogix regional sorting and warehousing facility"
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-6">
              <div>
                <p className="font-heading text-[18px] sm:text-[19px] font-semibold text-white tracking-[-0.015em]">Sorting &amp; Warehousing Hubs</p>
                <p className="text-[14px] font-normal text-slate-200 mt-1 leading-[1.55]">Cross-docking and barcode scanning across major Indian corridors</p>
              </div>
            </div>
          </div>
          <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200">
            <Image
              src="/assets/aistudio/LuxLogix_Warehouse_Loading_Team_02c67609.png"
              alt="LuxLogix warehouse loading team and last-mile delivery van"
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D]/85 via-[#0F1F3D]/20 to-transparent flex items-end p-6">
              <div>
                <p className="font-heading text-[18px] sm:text-[19px] font-semibold text-white tracking-[-0.015em]">Door-to-Door Last-Mile Delivery</p>
                <p className="text-[14px] font-normal text-slate-200 mt-1 leading-[1.55]">Verified drivers with UPI, Card, and Cash on Delivery collection</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BECOME A DRIVER & BUSINESS PARTNERSHIPS */}
      <section className="bg-slate-50 border-y border-slate-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="bg-gradient-to-r from-[#0F1F3D] to-[#1A3260] text-white rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-[12px] font-semibold text-[#4ADE80]">For Truck Owners &amp; Drivers</p>
              <h2 className="text-[25px] sm:text-[28px] lg:text-[34px] font-semibold tracking-[-0.02em] leading-[1.2] text-white">Drive &amp; Earn with LuxLogix Across India</h2>
              <p className="text-[15px] sm:text-[16px] font-normal text-slate-200 leading-[1.65]">
                Register your Two-Wheeler, Tata Ace, Pickup, or Container Truck online. Accept verified cargo jobs and track completed delivery payouts directly in your Driver Panel.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/become-driver"
                className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                Become a Driver
              </Link>
              <Link
                href="/driver/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white border border-white/25 hover:bg-white/10 rounded-xl active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
              >
                Driver Sign In
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-[12px] font-medium text-[#017A2B]">Enterprise &amp; Hub Partners</p>
              <h2 className="text-[25px] sm:text-[28px] lg:text-[34px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">Business Partnerships</h2>
              <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
                Need regular B2B freight contracts, multi-truck fleet attachment, or regional sorting hub partnerships? Submit your details and our commercial team will connect.
              </p>
            </div>
            <div className="lg:col-span-7">
              <PartnerInquiryForm />
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ & 24/7 CONTACT DESK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-1.5">
              <h2 className="text-[25px] sm:text-[28px] lg:text-[34px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">Frequently Asked Questions</h2>
              <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.6]">
                Quick answers on transparent pricing, step-by-step booking, and tracking.
              </p>
            </div>
            <FaqAccordion />
            <Link href="/faq" className="text-[14px] sm:text-[15px] font-semibold text-[#017A2B] hover:text-[#053317] hover:underline inline-flex items-center gap-1.5">
              Read All FAQs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1.5">
                <h2 className="text-[25px] sm:text-[28px] lg:text-[34px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">24/7 Customer Support Desk</h2>
                <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.6]">
                  Need assistance with a booking or active shipment? Reach us anytime.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#017A2B] hover:text-[#053317] hover:underline whitespace-nowrap"
              >
                Support Center <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
              <a
                href={BRAND.phoneHref}
                className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150"
              >
                <Phone className="w-4 h-4 text-[#01A039] shrink-0" />
                <div>
                  <p className="font-semibold text-[#0F1F3D]">Call 24/7</p>
                  <p className="text-slate-600 font-medium tabular-nums mt-0.5">{BRAND.phone}</p>
                </div>
              </a>
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150"
              >
                <MessageCircle className="w-4 h-4 text-[#01A039] shrink-0" />
                <div>
                  <p className="font-semibold text-[#0F1F3D]">WhatsApp</p>
                  <p className="text-slate-600 mt-0.5">Instant Chat</p>
                </div>
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150"
              >
                <Mail className="w-4 h-4 text-[#0F1F3D] shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#0F1F3D]">Email</p>
                  <p className="text-slate-600 truncate mt-0.5">{BRAND.email}</p>
                </div>
              </a>
            </div>
            <HomeContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
