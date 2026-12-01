import React from 'react';
import Link from 'next/link';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';
import { LuxLogixMark } from '@/src/components/Navbar.tsx';

export function Footer() {
  return (
    <footer className="bg-[#01822E] text-white border-t border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-flex items-center">
              <LuxLogixMark light />
            </Link>
            <p className="text-[13px] text-white/95 max-w-md leading-[1.65] font-normal">
              Moving India Forward, One Delivery at a Time. Pan-India freight forwarding, FTL/PTL cargo, parcel delivery, and verified fleet transport across all 28 States and 8 Union Territories.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1 text-[13px]">
              <a
                href={BRAND.phoneHref}
                className="inline-flex items-center gap-2 text-white hover:text-white/80 transition-colors font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4 text-white" />
                {BRAND.phone}
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-2 text-white hover:text-white/80 transition-colors font-medium"
              >
                <Mail className="w-4 h-4 text-white" />
                {BRAND.email}
              </a>
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white hover:text-white/80 transition-colors font-semibold"
              >
                <MessageCircle className="w-4 h-4 text-white" />
                WhatsApp Support
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-white">Logistics Services</h3>
            <ul className="space-y-2.5 text-[13px] text-white leading-[1.6] font-medium">
              <li><Link href="/services/full-truck-load" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Full Truck Load (FTL)</Link></li>
              <li><Link href="/services/part-truck-load" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Part Truck Load (PTL)</Link></li>
              <li><Link href="/services/parcel-delivery" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Parcel Delivery</Link></li>
              <li><Link href="/services/express-delivery" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Express Delivery</Link></li>
              <li><Link href="/services/ecommerce-logistics" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">E-commerce Logistics</Link></li>
              <li><Link href="/services/warehouse-and-storage" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Warehouse &amp; Storage</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-white">Platform &amp; Portals</h3>
            <ul className="space-y-2.5 text-[13px] text-white leading-[1.6] font-medium">
              <li><Link href="/book?mode=truck" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Book a Truck</Link></li>
              <li><Link href="/book?mode=load" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Book a Load</Link></li>
              <li><Link href="/track" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Track Your Order</Link></li>
              <li><Link href="/pricing" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Rate Card &amp; Calculator</Link></li>
              <li><Link href="/network" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Pan India Network</Link></li>
              <li><Link href="/customer/login" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Customer Portal</Link></li>
              <li><Link href="/driver/login" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Driver Portal</Link></li>
              <li><Link href="/admin/login" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Admin Console</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-white">Company &amp; Support</h3>
            <ul className="space-y-2.5 text-[13px] text-white leading-[1.6] font-medium">
              <li><Link href="/about" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">About LuxLogix</Link></li>
              <li><Link href="/become-driver" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Become a Driver</Link></li>
              <li><Link href="/contact" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">24/7 Support Desk</Link></li>
              <li><Link href="/contact?category=shipment_complaint#ticket-form" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Raise a Complaint</Link></li>
              <li><Link href="/faq" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Frequently Asked Questions</Link></li>
              <li><Link href="/privacy-policy" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Privacy Policy</Link></li>
              <li><Link href="/terms" className="inline-block hover:text-[#4ADE80] hover:translate-x-0.5 transition-all duration-150">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-7 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] sm:text-[13px] text-white">
          <p>© {new Date().getFullYear()} LuxLogix Transport &amp; Supply Chain Solutions. All rights reserved.</p>
          <p className="text-white font-semibold">{BRAND.subTagline} · {BRAND.supportHours}</p>
        </div>
      </div>
    </footer>
  );
}
