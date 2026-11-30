import React from 'react';
import { BRAND } from '@/src/lib/constants.ts';

export default function TermsPage() {
  return (
    <div className="bg-white text-[#0F1F3D] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-2.5 border-b border-slate-200 pb-6">
          <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">Service Agreement</p>
          <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">Terms &amp; Conditions</h1>
          <p className="text-[12px] font-medium text-slate-500">Effective: November 2026 · {BRAND.domain}</p>
        </div>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">1. Carriage &amp; Prohibited Cargo</h2>
          <p>
            Shippers warrant that all consignments tendered to LuxLogix are accurately declared for weight, dimensions, and value, accompanied by valid GST invoices and e-Waybills where mandated by Indian law. Hazardous explosives, narcotics, contraband, and undeclared currency are strictly prohibited.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">2. Pricing, Volumetric Weight &amp; Taxes</h2>
          <p>
            Freight quotes displayed during booking are calculated on chargeable weight (greater of actual weight or volumetric weight computed as Length × Width × Height in cm divided by 5,000), route distance, vehicle category, and 18% GST. Discrepancies in declared cargo dimensions or weight discovered during sorting hub verification may require tariff adjustment prior to dispatch.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">3. Cancellations &amp; Refunds</h2>
          <p>
            Bookings may be cancelled by the customer from the Customer Dashboard while in &ldquo;Order Booked&rdquo; or &ldquo;Pickup Scheduled&rdquo; status. Once picked up by a fleet driver, cancellations are subject to operational linehaul recovery charges. Approved prepaid refunds are logged by LuxLogix administration and remitted via the original payment channel.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">4. Mapping &amp; Location Terms</h2>
          <p>
            Use of interactive route previews and live delivery tracking maps is governed by Google Maps/Google Earth Additional Terms of Service. Route travel times are estimates and subject to highway traffic, weather, and statutory state check-post conditions.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">5. Governing Law &amp; Support</h2>
          <p>
            These terms are governed by the laws of India. For claims, transit insurance inquiries, or billing disputes, contact {BRAND.email} or call {BRAND.phone}.
          </p>
        </section>
      </div>
    </div>
  );
}
