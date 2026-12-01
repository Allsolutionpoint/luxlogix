'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, HelpCircle, Loader2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';
import { CustomSelect } from '@/src/components/CustomSelect.tsx';

type SupportCategory = 'general' | 'shipment_complaint' | 'billing' | 'partner_inquiry';

const CATEGORY_OPTIONS: Array<{ value: SupportCategory; label: string; description: string }> = [
  { value: 'general', label: 'General Inquiry', description: 'Questions about routes, pickup, or schedules' },
  { value: 'shipment_complaint', label: 'Shipment Complaint', description: 'Report delay, damage, or active load escalation' },
  { value: 'billing', label: 'Billing / GST Invoice / Refund', description: 'Tax invoice copies, COD or payment adjustments' },
  { value: 'partner_inquiry', label: 'Enterprise / Partner Desk', description: 'B2B contracts, multi-truck fleet or hub inquiries' },
];

function ContactPageInner({
  initialCategory,
  initialTrackingId,
}: {
  initialCategory: SupportCategory;
  initialTrackingId: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<SupportCategory>(initialCategory);
  const [trackingId, setTrackingId] = useState(initialTrackingId);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ticketNumber, setTicketNumber] = useState('');

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setTicketNumber('');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'support_ticket',
          name,
          email,
          phone,
          category,
          trackingId: trackingId.trim() || undefined,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your ticket.');
      } else {
        setTicketNumber(data.ticket.ticketNumber);
        setSubject('');
        setMessage('');
        setTrackingId('');
      }
    } catch {
      setError('Network error submitting support request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-14 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">24x7 Pan-India Support Desk</p>
            <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">
              Contact &amp; Shipment Support
            </h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
              Speak directly with our freight dispatch and customer escalation team or file a tracked support ticket / shipment complaint.
            </p>
          </div>

          <div className="space-y-3.5">
            <a
              href={BRAND.phoneHref}
              className="group flex items-center justify-between gap-3.5 p-4 bg-white border border-slate-200 rounded-xl hover:border-[#01A039] hover:bg-[#F1FAF4]/40 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99] transition-all duration-150"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F1FAF4] border border-[#CBEAD6] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-[#01A039]" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-slate-500">24x7 Dispatch &amp; Escalation Line</p>
                  <p className="text-[16px] sm:text-[18px] font-semibold text-[#0F1F3D] group-hover:text-[#053317] tabular-nums mt-0.5">{BRAND.phone}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
            </a>

            <a
              href={BRAND.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3.5 p-4 bg-white border border-slate-200 rounded-xl hover:border-[#01A039] hover:bg-[#F1FAF4]/40 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99] transition-all duration-150"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F1FAF4] border border-[#CBEAD6] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-[#01A039]" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-slate-500">WhatsApp Logistics Helpdesk</p>
                  <p className="text-[16px] sm:text-[18px] font-semibold text-[#0F1F3D] group-hover:text-[#053317] mt-0.5">Message +91 {BRAND.phone}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
            </a>

            <a
              href={`mailto:${BRAND.email}`}
              className="group flex items-center justify-between gap-3.5 p-4 bg-white border border-slate-200 rounded-xl hover:border-[#01A039] hover:bg-[#F1FAF4]/40 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99] transition-all duration-150"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-[#0F1F3D] group-hover:text-[#01A039] transition-colors" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-slate-500">Official Operations Email</p>
                  <p className="text-[16px] sm:text-[18px] font-semibold text-[#0F1F3D] group-hover:text-[#053317] truncate mt-0.5">{BRAND.email}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
            </a>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold text-[#0F1F3D] bg-white border border-slate-300 hover:border-[#01A039] hover:text-[#053317] hover:bg-[#F1FAF4]/50 rounded-xl active:scale-[0.98] transition-all duration-150"
            >
              Track Shipment Status
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold text-[#017A2B] bg-[#F1FAF4] border border-[#CBEAD6] hover:bg-[#E4F5EA] rounded-xl active:scale-[0.98] transition-all duration-150"
            >
              <HelpCircle className="w-4 h-4" />
              Browse FAQs
            </Link>
          </div>
        </div>

        <form
          id="ticket-form"
          onSubmit={submitTicket}
          className="lg:col-span-7 scroll-mt-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm"
        >
          <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D]">
            Submit a Support Ticket or Shipment Complaint
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Category</label>
              <CustomSelect
                ariaLabel="Support Ticket Category"
                value={category}
                onChange={(val) => setCategory(val as SupportCategory)}
                options={CATEGORY_OPTIONS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Tracking ID (Optional)</label>
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                placeholder="e.g. LLX2601ABC12"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of request"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Detailed Message</label>
            <textarea
              rows={4}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include pickup/delivery details or issue specifics..."
              className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
            />
          </div>

          {error && <p className="text-[14px] text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">{error}</p>}
          {ticketNumber && (
            <div className="text-[14px] text-emerald-700 bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Support ticket <strong>{ticketNumber}</strong> logged successfully. Our 24x7 desk will respond shortly.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-150"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit Ticket
          </button>
        </form>
      </div>
    </div>
  );
}

function ContactPageContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const trackingParam = searchParams.get('trackingId');

  const initialCategory: SupportCategory =
    categoryParam === 'shipment_complaint' ||
    categoryParam === 'billing' ||
    categoryParam === 'partner_inquiry' ||
    categoryParam === 'general'
      ? categoryParam
      : 'general';

  const initialTrackingId = trackingParam ? trackingParam.toUpperCase() : '';

  return (
    <ContactPageInner
      key={`${initialCategory}-${initialTrackingId}`}
      initialCategory={initialCategory}
      initialTrackingId={initialTrackingId}
    />
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-14 px-4 sm:px-6 lg:px-8 text-[15px] text-slate-500">
          Loading support desk...
        </div>
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}
