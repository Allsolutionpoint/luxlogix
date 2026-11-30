import React from 'react';
import { BRAND } from '@/src/lib/constants.ts';

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white text-[#0F1F3D] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-2.5 border-b border-slate-200 pb-6">
          <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">Legal &amp; Data Protection</p>
          <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">Privacy Policy</h1>
          <p className="text-[12px] font-medium text-slate-500">Last updated: November 2026 · LuxLogix Transport &amp; Supply Chain Solutions</p>
        </div>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">1. Information We Collect</h2>
          <p>
            LuxLogix collects sender and receiver names, pickup and delivery addresses, contact phone numbers, email addresses, shipment specifications, and optional GST details solely to execute freight booking, customs/e-Waybill documentation, invoicing, and delivery notifications.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">2. Driver KYC &amp; Consent-Gated GPS Location Data</h2>
          <p>
            Drivers onboarding with LuxLogix provide Driving Licence numbers, vehicle registration records, and government ID references strictly for statutory transport compliance and fraud prevention. Real-time GPS coordinates are collected and transmitted ONLY when the driver explicitly toggles GPS sharing consent AND is assigned to an active, accepted delivery. Tracking ceases automatically once delivery completes or consent is withdrawn.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">3. Google Maps Platform &amp; Google Privacy Policy</h2>
          <p>
            LuxLogix uses Google Maps Platform services (including Maps JavaScript API, Routes API, and Geocoding API) to render delivery routes, verify distances, and display active driver locations. By using our route tracking and distance tools, you acknowledge and agree to be bound by the{' '}
            <a
              href="https://maps.google.com/help/terms_maps/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#017A2B] font-semibold underline"
            >
              Google Maps/Google Earth Additional Terms of Service
            </a>{' '}
            and the{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#017A2B] font-semibold underline"
            >
              Google Privacy Policy
            </a>
            .
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">4. Payment Security</h2>
          <p>
            Online payments are processed via Razorpay. LuxLogix never stores raw debit/credit card numbers, CVV codes, or UPI PINs on our servers. Only gateway transaction IDs, invoice numbers, and payment verification statuses are persisted for accounting and refund reconciliation.
          </p>
        </section>

        <section className="space-y-2.5 text-[15px] sm:text-[16px] font-normal text-slate-700 leading-[1.65]">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">5. Contact Our Data Officer</h2>
          <p>
            For account data requests, correction, or privacy inquiries, email{' '}
            <a href={`mailto:${BRAND.email}`} className="text-[#017A2B] font-semibold underline">{BRAND.email}</a> or call{' '}
            <a href={BRAND.phoneHref} className="text-[#017A2B] font-semibold underline">{BRAND.phone}</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
