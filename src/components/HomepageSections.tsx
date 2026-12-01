'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MapPin,
  PackageSearch,
  Phone,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { BRAND, INDIAN_STATES_AND_UTS } from '@/src/lib/constants.ts';
import { useToast } from '@/src/components/ToastProvider.tsx';
import { CustomSelect } from '@/src/components/CustomSelect.tsx';

interface ServiceAreaMatch {
  pincode: string;
  city: string;
  state: string;
  zone: string;
  hubName: string;
  pickupAvailable: boolean;
  deliveryAvailable: boolean;
  expressEligible: boolean;
  codEligible: boolean;
  estimatedDaysBase: number;
}

interface PinLookupState {
  serviceable: boolean;
  pincode?: string;
  area?: ServiceAreaMatch;
  message?: string;
  error?: string;
}

export function HeroTrackCard() {
  const router = useRouter();
  const [trackId, setTrackId] = useState('');

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm hover:border-[#0F1F3D] transition-colors">
      <div className="space-y-3.5">
        <div className="w-11 h-11 rounded-xl bg-[#F1FAF4] text-[#0F1F3D] flex items-center justify-center border border-[#CBEAD6]">
          <PackageSearch className="w-5 h-5 text-[#01A039]" />
        </div>
        <div>
          <h2 className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F1F3D]">Track Your Order</h2>
          <p className="text-[15px] font-normal text-slate-600 mt-2 leading-[1.6]">
            Track your shipment using your tracking ID.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const clean = trackId.trim().toUpperCase();
          router.push(clean ? `/track?id=${encodeURIComponent(clean)}` : '/track');
        }}
        className="mt-6 space-y-2.5"
      >
        <input
          type="text"
          value={trackId}
          onChange={(e) => setTrackId(e.target.value.toUpperCase())}
          placeholder="Enter Tracking ID (e.g. LLX-...)"
          aria-label="Enter tracking ID"
          className="w-full px-3.5 py-2.5 min-h-[46px] text-[14px] font-normal border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-[#01A039]"
        />
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
        >
          Track Order
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

export function PincodeQuickChecker() {
  const [pickupPin, setPickupPin] = useState('');
  const [deliveryPin, setDeliveryPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [pickupResult, setPickupResult] = useState<PinLookupState | null>(null);
  const [deliveryResult, setDeliveryResult] = useState<PinLookupState | null>(null);

  async function lookupPin(pin: string): Promise<PinLookupState> {
    const res = await fetch(`/api/serviceability?pincode=${encodeURIComponent(pin.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      return { serviceable: false, pincode: pin, error: data.error || 'Invalid PIN code.' };
    }
    return { ...data, pincode: pin };
  }

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (pickupPin.length !== 6 || deliveryPin.length !== 6) return;
    setLoading(true);
    try {
      const [pRes, dRes] = await Promise.all([lookupPin(pickupPin), lookupPin(deliveryPin)]);
      setPickupResult(pRes);
      setDeliveryResult(dRes);
    } catch {
      setPickupResult({ serviceable: false, error: 'Unable to check PIN code right now.' });
      setDeliveryResult(null);
    } finally {
      setLoading(false);
    }
  }

  const bothServiceable = Boolean(pickupResult?.area?.pickupAvailable && deliveryResult?.area?.deliveryAvailable);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h3 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] leading-[1.25] text-[#0F1F3D]">
            Check Transport Availability in Your City
          </h3>
          <p className="text-[15px] font-normal text-slate-600 mt-1.5 leading-[1.6]">
            Enter your 6-digit Pickup and Delivery PIN codes to verify hub serviceability, Express eligibility, and COD availability.
          </p>
        </div>
        <Link
          href="/network"
          className="text-[14px] font-semibold text-[#017A2B] hover:text-[#053317] hover:underline whitespace-nowrap shrink-0"
        >
          View All Hub PINs →
        </Link>
      </div>

      <form onSubmit={handleCheck} className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
        <div className="md:col-span-4">
          <label htmlFor="checker-pickup-pin" className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">
            Pickup PIN Code
          </label>
          <input
            id="checker-pickup-pin"
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={pickupPin}
            onChange={(e) => setPickupPin(e.target.value.replace(/\D/g, ''))}
            placeholder="e.g. 110001 (New Delhi)"
            className="w-full px-4 py-3 min-h-[46px] rounded-xl border border-slate-300 text-[14px] font-normal tabular-nums focus:outline-none focus:border-[#01A039]"
          />
        </div>

        <div className="md:col-span-4">
          <label htmlFor="checker-delivery-pin" className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">
            Delivery PIN Code
          </label>
          <input
            id="checker-delivery-pin"
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={deliveryPin}
            onChange={(e) => setDeliveryPin(e.target.value.replace(/\D/g, ''))}
            placeholder="e.g. 400001 (Mumbai)"
            className="w-full px-4 py-3 min-h-[46px] rounded-xl border border-slate-300 text-[14px] font-normal tabular-nums focus:outline-none focus:border-[#01A039]"
          />
        </div>

        <div className="md:col-span-4">
          <button
            type="submit"
            disabled={loading || pickupPin.length !== 6 || deliveryPin.length !== 6}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 text-white text-[14px] sm:text-[15px] font-semibold shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Check Availability
          </button>
        </div>
      </form>

      {/* Quick sample lane selector for instant testing */}
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-600">
        <span className="font-medium">Try configured hubs:</span>
        {[
          { label: 'Delhi (110001) → Mumbai (400001)', p: '110001', d: '400001' },
          { label: 'Bengaluru (560001) → Hyderabad (500001)', p: '560001', d: '500001' },
          { label: 'Kolkata (700001) → Guwahati (781001)', p: '700001', d: '781001' },
        ].map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setPickupPin(sample.p);
              setDeliveryPin(sample.d);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#F1FAF4] hover:border-[#CBEAD6] border border-slate-200 text-[#0F1F3D] text-[12px] font-medium tabular-nums transition-colors"
          >
            {sample.label}
          </button>
        ))}
      </div>

      {(pickupResult || deliveryResult) && (
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Origin Pickup Hub', res: pickupResult, role: 'pickup' as const },
            { title: 'Destination Delivery Hub', res: deliveryResult, role: 'delivery' as const },
          ].map(({ title, res, role }) =>
            res ? (
              <div
                key={title}
                className={`rounded-xl border p-4 text-xs sm:text-[13px] space-y-1.5 ${
                  res.area && (role === 'pickup' ? res.area.pickupAvailable : res.area.deliveryAvailable)
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-slate-50 border-slate-300'
                }`}
              >
                <p className="font-semibold text-slate-700">{title}</p>
                {res.area ? (
                  <>
                    <p className="text-sm sm:text-base font-bold text-[#0F1F3D] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      {res.area.city}, {res.area.state} ({res.area.pincode})
                    </p>
                    <p className="text-emerald-700 leading-relaxed">
                      Hub: {res.area.hubName} · Zone: {res.area.zone} ·{' '}
                      {res.area.expressEligible ? 'Express Eligible' : 'Standard Surface'} ·{' '}
                      {res.area.codEligible ? 'COD Supported' : 'Prepaid'}
                    </p>
                  </>
                ) : (
                  <p className="text-slate-700 flex items-start gap-1.5">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-slate-500" />
                    <span>{res.error || res.message}</span>
                  </p>
                )}
              </div>
            ) : null
          )}

          {bothServiceable && pickupResult?.area && deliveryResult?.area && (
            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 bg-[#0F1F3D] text-white rounded-xl p-4">
              <div className="text-sm">
                <span className="font-bold text-[#4ADE80]">Route Ready:</span>{' '}
                {pickupResult.area.city} ({pickupResult.area.pincode}) → {deliveryResult.area.city} ({deliveryResult.area.pincode})
              </div>
              <Link
                href={`/book?pickupCity=${encodeURIComponent(pickupResult.area.city)}&pickupState=${encodeURIComponent(pickupResult.area.state)}&pickupPincode=${pickupResult.area.pincode}&deliveryCity=${encodeURIComponent(deliveryResult.area.city)}&deliveryState=${encodeURIComponent(deliveryResult.area.state)}&deliveryPincode=${pickupResult.area.pincode}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#01A039] hover:bg-[#01822E] rounded-lg whitespace-nowrap"
              >
                Book This Route <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-[13px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#01A039]" />
          Coverage spanning {INDIAN_STATES_AND_UTS.length} Indian States &amp; Union Territories
        </span>
        <span>Live serviceability verified directly against LuxLogix hub database</span>
      </div>
    </div>
  );
}

export function PartnerInquiryForm() {
  const { showToast } = useToast();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [partnershipType, setPartnershipType] = useState<'enterprise_b2b' | 'franchise_hub' | 'fleet_owner' | 'ecommerce_fulfillment'>('enterprise_b2b');
  const [monthlyVolume, setMonthlyVolume] = useState('50–250 Tons / Month');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'partner_application',
          companyName,
          contactName,
          email,
          phone,
          city,
          state,
          partnershipType,
          monthlyVolume,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to submit partner application.');
      } else {
        const msg = `Application #${data.application.id} received. Our Enterprise & Hub Partnerships desk will follow up.`;
        setSuccessMsg(msg);
        showToast({ kind: 'success', title: 'Partnership Inquiry Submitted', description: msg });
        setCompanyName('');
        setContactName('');
        setEmail('');
        setPhone('');
        setCity('');
        setNotes('');
      }
    } catch {
      setErrorMsg('Network error submitting application.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
      <h3 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F1F3D]">Apply for Business or Hub Partnership</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Company / Fleet Name"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <input
          type="text"
          required
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder="Authorized Contact Person"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Business Email"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Mobile Number"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <input
          type="text"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <CustomSelect
          ariaLabel="Partner State or UT"
          value={state}
          onChange={setState}
          options={INDIAN_STATES_AND_UTS.map((st) => ({ value: st, label: st }))}
        />
        <CustomSelect
          ariaLabel="Partnership Type"
          value={partnershipType}
          onChange={(val) => setPartnershipType(val as typeof partnershipType)}
          options={[
            { value: 'enterprise_b2b', label: 'Enterprise B2B Freight Contract' },
            { value: 'franchise_hub', label: 'Franchise Sorting Hub Partner' },
            { value: 'fleet_owner', label: 'Fleet Owner Attachment (3+ Trucks)' },
            { value: 'ecommerce_fulfillment', label: 'E-commerce Seller Account' },
          ]}
        />
        <input
          type="text"
          required
          value={monthlyVolume}
          onChange={(e) => setMonthlyVolume(e.target.value)}
          placeholder="Estimated Monthly Load Volume"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
      </div>
      <textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Primary trade lanes, cargo type, or warehouse requirements"
        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
      />

      {errorMsg && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">{errorMsg}</p>}
      {successMsg && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">{successMsg}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] disabled:opacity-50 rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Submit Partnership Application
      </button>
    </form>
  );
}

const FAQS = [
  {
    q: 'How are LuxLogix transport charges calculated?',
    a: 'Charges are computed transparently from vehicle category base fare, verified route distance (km), chargeable weight (higher of actual weight or volumetric weight L×W×H / 5000), optional transit insurance (1.5%), COD handling if applicable, and 18% GST. The exact breakdown is shown before booking.',
  },
  {
    q: 'Does LuxLogix provide real-time GPS tracking on shipments?',
    a: 'Yes. Once an approved driver accepts a consignment and explicitly enables GPS sharing while on an active delivery, live coordinates appear on the Google Maps route view alongside every timestamped hub milestone.',
  },
  {
    q: 'Which payment methods are supported across India?',
    a: 'We support UPI (GPay, PhonePe, Paytm, BHIM), Credit & Debit Cards, Net Banking, Digital Wallets via Razorpay, and Cash on Delivery on eligible PIN codes.',
  },
  {
    q: 'How can truck owners or commercial drivers join the LuxLogix fleet?',
    a: 'Visit the Become a Driver page, upload your Driving Licence, Vehicle Registration (RC), and verification reference. Once approved by our compliance team, you receive jobs directly in your Driver Dashboard.',
  },
  {
    q: 'Can I cancel a shipment after booking?',
    a: 'Orders in "Order Booked" or "Pickup Scheduled" status can be cancelled directly from your Customer Dashboard before vehicle pickup begins.',
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full px-5 py-4.5 text-left flex items-center justify-between gap-4 hover:bg-[#F1FAF4]/60 transition-colors"
            >
              <span className={`text-[15px] font-semibold tracking-[-0.005em] leading-snug transition-colors ${isOpen ? 'text-[#053317]' : 'text-[#0F1F3D]'}`}>
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#01A039]' : 'text-slate-400'
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="faq-body"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 text-[15px] font-normal text-slate-600 leading-[1.65]">{item.a}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function HomeContactForm() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'support_ticket',
          category: 'general',
          name,
          email,
          phone,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send message.');
      } else {
        const msg = `Ticket ${data.ticket.ticketNumber} created. Our 24x7 desk will respond shortly.`;
        setSuccess(msg);
        showToast({ kind: 'success', title: 'Support Ticket Created', description: msg });
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Network error submitting inquiry.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <h3 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F1F3D]">Send Us a Message</h3>
        <a href={BRAND.phoneHref} className="inline-flex items-center gap-1.5 text-[13px] sm:text-[14px] font-semibold text-[#017A2B] hover:underline tabular-nums">
          <Phone className="w-3.5 h-3.5" />
          {BRAND.phone}
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Full Name"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Mobile Number"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject / Route Inquiry"
          className="px-3.5 py-2.5 min-h-[44px] text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
        />
      </div>
      <textarea
        rows={3}
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tell us about your shipment, route, or support request..."
        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
      />
      {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">{error}</p>}
      {success && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">{success}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Send Support Inquiry
      </button>
    </form>
  );
}
