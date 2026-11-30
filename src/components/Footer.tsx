import React from 'react';
import Link from 'next/link';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';
import { LuxLogixMark } from '@/src/components/Navbar.tsx';

export function Footer() {
  return (
    <footer className="bg-gradient-to-b from-[#0F1F3D] to-[#0A1529] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <LuxLogixMark light />
            </Link>
            <p className="text-xs sm:text-sm text-slate-300/90 max-w-sm leading-relaxed">
              Moving India Forward, One Delivery at a Time. Pan-India freight forwarding, FTL/PTL cargo, parcel delivery, and verified fleet transport across all 28 States and 8 Union Territories.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs sm:text-sm">
              <a
                href={BRAND.phoneHref}
                className="inline-flex items-center gap-2 text-white hover:text-[#4ADE80] transition-colors font-medium tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#4ADE80]" />
                {BRAND.phone}
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-2 text-slate-300 hover:text-[#4ADE80] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#4ADE80]" />
                {BRAND.email}
              </a>
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-emerald-400 hover:text-white transition-colors font-medium"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Support
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4ADE80]">Logistics Services</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/services/full-truck-load" className="hover:text-white transition-colors">Full Truck Load (FTL)</Link></li>
              <li><Link href="/services/part-truck-load" className="hover:text-white transition-colors">Part Truck Load (PTL)</Link></li>
              <li><Link href="/services/parcel-delivery" className="hover:text-white transition-colors">Parcel Delivery</Link></li>
              <li><Link href="/services/express-delivery" className="hover:text-white transition-colors">Express Delivery</Link></li>
              <li><Link href="/services/ecommerce-logistics" className="hover:text-white transition-colors">E-commerce Logistics</Link></li>
              <li><Link href="/services/warehouse-and-storage" className="hover:text-white transition-colors">Warehouse &amp; Storage</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4ADE80]">Platform &amp; Portals</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/book?mode=truck" className="hover:text-white transition-colors">Book a Truck</Link></li>
              <li><Link href="/book?mode=load" className="hover:text-white transition-colors">Book a Load</Link></li>
              <li><Link href="/track" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Rate Card &amp; Calculator</Link></li>
              <li><Link href="/network" className="hover:text-white transition-colors">Pan India Network</Link></li>
              <li><Link href="/customer/login" className="hover:text-white transition-colors">Customer Portal</Link></li>
              <li><Link href="/driver/login" className="hover:text-white transition-colors">Driver Portal</Link></li>
              <li><Link href="/admin/login" className="hover:text-white transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4ADE80]">Company &amp; Support</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/about" className="hover:text-white transition-colors">About LuxLogix</Link></li>
              <li><Link href="/become-driver" className="hover:text-white transition-colors">Become a Driver</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Support &amp; Complaints</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} LuxLogix Transport &amp; Supply Chain Solutions. All rights reserved.</p>
          <p>{BRAND.subTagline} · {BRAND.supportHours}</p>
        </div>
      </div>
    </footer>
  );
}
