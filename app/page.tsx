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
import heroHighwayImg from '@/src/assets/images/hero_freight_highway_1795870104690.jpg';
import warehouseHubImg from '@/src/assets/images/warehouse_fulfillment_hub_1795870104641.jpg';
import deliveryVanImg from '@/src/assets/images/last_mile_delivery_van_1795870105403.jpg';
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
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <span className="font-semibold text-[#017A2B]">All India Transport &amp; Freight</span>
                <span aria-hidden="true">·</span>
                <span>{BRAND.subTagline}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F1F3D] leading-[1.12] [text-wrap:balance]">
                Moving India Forward, One Delivery at a Time.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Fast, Safe &amp; Affordable Logistics Solutions Across India.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/book?mode=truck"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors whitespace-nowrap"
                >
                  Book a Truck
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold text-[#0F1F3D] bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap"
                >
                  Calculate Freight Price
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 relative h-60 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 bg-[#0F1F3D]">
                <Image
                  src={heroHighwayImg}
                  alt="LuxLogix heavy transport truck operating across Indian highways"
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D]/85 via-[#0F1F3D]/20 to-transparent flex items-end p-4">
                  <p className="text-xs font-medium text-white">
                    Dedicated FTL Trucks · Consolidated PTL Loads · Door-to-Door Parcels
                  </p>
                </div>
              </div>
              <div className="relative h-44 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 bg-white">
                <Image
                  src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_4.34.07_PM_a3527a6e.jpeg"
                  alt="LuxLogix Loads For All India Official Fleet Signage"
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          {/* Three Large Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-[#01A039] transition-colors">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#F1FAF4] text-[#01A039] border border-[#CBEAD6] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-[#0F1F3D]">BOOK A TRUCK</h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Book transport for your goods easily. Choose from Two-Wheelers to 32-Foot Containers.
                  </p>
                </div>
              </div>
              <Link
                href="/book?mode=truck"
                className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
              >
                Book a Truck
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-[#0F1F3D] transition-colors">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0F1F3D] border border-slate-200 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-[#0F1F3D]">BOOK A LOAD</h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Post your load and connect with verified transporters for FTL, PTL, and commercial cargo.
                  </p>
                </div>
              </div>
              <Link
                href="/book?mode=load"
                className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl transition-colors"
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
      <section className="bg-gradient-to-br from-[#0F1F3D] to-[#1A3260] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-mono text-[#4ADE80]">WHY SHIP WITH LUXLOGIX</p>
              <h2 className="text-2xl sm:text-3xl font-bold [text-wrap:balance]">
                Built for Clarity, Safety &amp; Reliable Transit Across India
              </h2>
            </div>

            {/* Genuine architectural facts strictly from system configuration */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left border-t lg:border-t-0 pt-4 lg:pt-0 border-white/15">
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#4ADE80]">{VEHICLE_CATEGORIES.length}</p>
                <p className="text-xs text-slate-300">Vehicle Categories</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-white">{INDIAN_STATES_AND_UTS.length}</p>
                <p className="text-xs text-slate-300">States &amp; UTs Served</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-white">{SHIPMENT_STATUS_STAGES.length}</p>
                <p className="text-xs text-slate-300">Tracking Checkpoints</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400">24/7</p>
                <p className="text-xs text-slate-300">Dispatch Desk</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
                  className="bg-white/5 border border-white/15 rounded-2xl p-5 space-y-2.5 hover:bg-white/10 hover:border-white/25 transition-colors"
                >
                  <Icon className="w-5 h-5 text-[#4ADE80]" />
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CORE LOGISTICS SERVICES + HUB PHOTOGRAPHY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#017A2B]">TRANSPORT SOLUTIONS</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F3D] mt-1">
              Logistics Services Tailored for Every Load
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5">
              From single urgent parcels to 25-ton heavy commercial machinery across India.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#017A2B] hover:underline whitespace-nowrap"
          >
            Explore All {LOGISTICS_SERVICES.length} Services <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredServices.map((svc, idx) => (
            <Link
              key={svc.slug}
              href={`/services/${svc.slug}`}
              className="group border border-slate-200 rounded-2xl p-6 hover:border-[#01A039] transition-colors bg-white flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-mono">{String(idx + 1).padStart(2, '0')} · {svc.category}</span>
                  <span>{svc.transitSla}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0F1F3D] group-hover:text-[#017A2B] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{svc.summary}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                <span className="font-mono text-[#0F1F3D]">{svc.startingRateLabel}</span>
                <span className="text-[#017A2B] inline-flex items-center gap-1">
                  Book or Learn More <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <div className="relative h-64 rounded-2xl overflow-hidden border border-slate-200">
            <Image
              src={warehouseHubImg}
              alt="LuxLogix regional sorting and warehousing facility"
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-5">
              <div>
                <p className="text-sm font-bold text-white">Sorting &amp; Warehousing Hubs</p>
                <p className="text-xs text-slate-200 mt-0.5">Cross-docking and barcode scanning across major Indian corridors</p>
              </div>
            </div>
          </div>
          <div className="relative h-64 rounded-2xl overflow-hidden border border-slate-200">
            <Image
              src={deliveryVanImg}
              alt="LuxLogix last-mile parcel and commercial delivery fleet"
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D]/85 via-[#0F1F3D]/20 to-transparent flex items-end p-5">
              <div>
                <p className="text-sm font-bold text-white">Door-to-Door Last-Mile Delivery</p>
                <p className="text-xs text-slate-200 mt-0.5">Verified drivers with UPI, Card, and Cash on Delivery collection</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BECOME A DRIVER & BUSINESS PARTNERSHIPS */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="bg-gradient-to-r from-[#0F1F3D] to-[#1A3260] text-white rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-mono text-[#4ADE80]">FOR TRUCK OWNERS &amp; DRIVERS</p>
              <h2 className="text-2xl sm:text-3xl font-bold">Drive &amp; Earn with LuxLogix Across India</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Register your Two-Wheeler, Tata Ace, Pickup, or Container Truck online. Accept verified cargo jobs and track completed delivery payouts directly in your Driver Panel.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/become-driver"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                Become a Driver
              </Link>
              <Link
                href="/driver/login"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-xl transition-colors whitespace-nowrap"
              >
                Driver Sign In
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-mono text-[#017A2B]">ENTERPRISE &amp; HUB PARTNERS</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F3D]">Business Partnerships</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F3D]">Frequently Asked Questions</h2>
              <p className="text-sm text-slate-600 mt-1">
                Quick answers on transparent pricing, step-by-step booking, and tracking.
              </p>
            </div>
            <FaqAccordion />
            <Link href="/faq" className="text-sm font-semibold text-[#017A2B] hover:underline inline-flex items-center gap-1">
              Read All FAQs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F3D]">24/7 Customer Support Desk</h2>
              <p className="text-sm text-slate-600 mt-1">
                Need assistance with a booking or active shipment? Reach us anytime.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <a
                href={BRAND.phoneHref}
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#B6E2C5] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#01A039]" />
                <div>
                  <p className="font-semibold text-[#0F1F3D]">Call 24/7</p>
                  <p className="font-mono text-slate-600 tabular-nums">{BRAND.phone}</p>
                </div>
              </a>
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <div>
                  <p className="font-semibold text-[#0F1F3D]">WhatsApp</p>
                  <p className="text-slate-600">Instant Chat</p>
                </div>
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#0F1F3D]" />
                <div>
                  <p className="font-semibold text-[#0F1F3D]">Email</p>
                  <p className="text-slate-600 truncate">{BRAND.email}</p>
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
