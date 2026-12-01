import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';

const FAQ_CATEGORIES = [
  {
    category: 'Booking & Pricing',
    items: [
      {
        q: 'How are LuxLogix shipment charges calculated?',
        a: 'Every quote combines your chosen vehicle base fare, highway route distance (computed via Google Maps Routes / corridor estimator), chargeable weight (the higher of actual weight or volumetric weight = L × W × H cm ÷ 5000), delivery speed multiplier, optional 1.5% transit insurance, optional ₹75 COD fee, and 18% GST.',
      },
      {
        q: 'Do you support both single parcels and full commercial truckloads?',
        a: 'Yes. We operate 12 vehicle categories ranging from 20 kg Two-Wheeler parcels and Tata Ace loads up to 22 Feet closed-body containers and 25,000 kg Heavy Commercial Vehicles.',
      },
      {
        q: 'Can I cancel a shipment and receive a refund?',
        a: 'Customers can cancel eligible bookings directly from their Customer Dashboard prior to transit pickup. Approved refunds for verified prepaid orders are processed back via the original payment method or managed in the Admin billing ledger.',
      },
    ],
  },
  {
    category: 'Live Order Tracking & GPS',
    items: [
      {
        q: 'How do I track my shipment?',
        a: 'Enter your unique LLX tracking ID on the Track Order page. You will see all 8 milestone checkpoints (Order Booked through Delivered) with exact timestamps and hub remarks.',
      },
      {
        q: 'When does live GPS tracking appear on the map?',
        a: 'Out of respect for driver privacy and accuracy, live GPS coordinates appear strictly when an assigned LuxLogix driver has granted explicit telemetry consent AND is actively in transit or out for delivery on that order. Otherwise, the map displays your origin and destination route.',
      },
    ],
  },
  {
    category: 'Payments & GST Billing',
    items: [
      {
        q: 'What payment methods are accepted across India?',
        a: 'We support UPI, Credit Cards, Debit Cards, Net Banking, Wallets via Razorpay, as well as Cash on Delivery (COD) on eligible PIN codes.',
      },
      {
        q: 'Do I receive a GST tax invoice?',
        a: 'Yes. Every confirmed booking generates an itemized invoice number stored in your Customer Dashboard under Invoices & Payments.',
      },
    ],
  },
  {
    category: 'Drivers & Fleet Partnerships',
    items: [
      {
        q: 'How do drivers register and start accepting loads?',
        a: 'Complete the Become a Driver form with your Driving Licence, Vehicle Registration Number, ID reference, and documents. Once verified by our admin team, you can sign in to the Driver Dashboard, accept assigned loads, share live GPS while on delivery, and upload Proof of Delivery.',
      },
      {
        q: 'How can businesses sign B2B lane contracts or partner with LuxLogix?',
        a: `Submit the Business Partnership form on the homepage or call our 24x7 desk on ${BRAND.phone} / ${BRAND.email}.`,
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="bg-white text-[#0F1F3D] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="space-y-2.5">
          <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">Knowledge Base</p>
          <h1 className="text-[30px] sm:text-[38px] lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">Frequently Asked Questions</h1>
          <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
            Everything you need to know about shipping across India with LuxLogix.
          </p>
        </div>

        <div className="space-y-10">
          {FAQ_CATEGORIES.map((group) => (
            <section key={group.category} className="space-y-4">
              <h2 className="text-[23px] sm:text-[26px] lg:text-[30px] font-semibold tracking-[-0.02em] text-[#0F1F3D] pb-2.5 border-b border-slate-200">{group.category}</h2>
              <div className="space-y-4">
                {group.items.map((item) => (
                  <div key={item.q} className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-slate-50/60">
                    <h3 className="text-[18px] sm:text-[19px] font-semibold tracking-[-0.015em] text-[#0F1F3D] leading-[1.3]">{item.q}</h3>
                    <p className="text-[15px] font-normal text-slate-600 mt-2 leading-[1.65]">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="bg-gradient-to-r from-[#0F1F3D] to-[#1A3260] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em]">Need help with an active consignment?</h2>
            <p className="text-[14px] font-normal text-slate-200 leading-[1.6]">
              Call {BRAND.phone} (24x7 Pan India Support) or submit a support ticket online.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
          >
            Contact Support <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
