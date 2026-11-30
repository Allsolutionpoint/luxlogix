'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<'general' | 'shipment_complaint' | 'billing' | 'partner_inquiry'>('general');
  const [trackingId, setTrackingId] = useState('');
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
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">24x7 Pan-India Support Desk</p>
            <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">Contact &amp; Shipment Support</h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
              Speak directly with our freight dispatch and customer escalation team or file a tracked support ticket / shipment complaint.
            </p>
          </div>

          <div className="space-y-3.5">
            <a
              href={BRAND.phoneHref}
              className="flex items-center gap-3.5 p-4 bg-white border border-slate-200 rounded-xl hover:border-[#B6E2C5] transition-colors"
            >
              <Phone className="w-5 h-5 text-[#01A039] shrink-0" />
              <div>
                <p className="text-[12px] font-medium text-slate-500">24x7 Dispatch &amp; Escalation Line</p>
                <p className="text-[16px] sm:text-[18px] font-semibold text-[#0F1F3D] tabular-nums mt-0.5">{BRAND.phone}</p>
              </div>
            </a>

            <a
              href={BRAND.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 bg-white border border-slate-200 rounded-xl hover:border-emerald-300 transition-colors"
            >
              <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-[12px] font-medium text-slate-500">WhatsApp Logistics Helpdesk</p>
                <p className="text-[16px] sm:text-[18px] font-semibold text-[#0F1F3D] mt-0.5">Message +91 {BRAND.phone}</p>
              </div>
            </a>

            <a
              href={`mailto:${BRAND.email}`}
              className="flex items-center gap-3.5 p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors"
            >
              <Mail className="w-5 h-5 text-[#0F1F3D] shrink-0" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-slate-500">Official Operations Email</p>
                <p className="text-[16px] sm:text-[18px] font-semibold text-[#0F1F3D] truncate mt-0.5">{BRAND.email}</p>
              </div>
            </a>
          </div>
        </div>

        <form onSubmit={submitTicket} className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D]">Submit a Support Ticket or Shipment Complaint</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Your Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Mobile Number</label>
              <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'general' | 'shipment_complaint' | 'billing' | 'partner_inquiry')}
                className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
              >
                <option value="general">General Inquiry</option>
                <option value="shipment_complaint">Shipment Complaint</option>
                <option value="billing">Billing / GST Invoice / Refund</option>
                <option value="partner_inquiry">Enterprise / Partner Desk</option>
              </select>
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
                className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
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
                className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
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
              className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>

          {error && <p className="text-[14px] text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{error}</p>}
          {ticketNumber && (
            <div className="text-[14px] text-emerald-700 bg-emerald-50 border border-emerald-200 p-3.5 rounded-lg flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Support ticket <strong>{ticketNumber}</strong> logged successfully. Our 24x7 desk will respond shortly.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit Ticket
          </button>
        </form>
      </div>
    </div>
  );
}
