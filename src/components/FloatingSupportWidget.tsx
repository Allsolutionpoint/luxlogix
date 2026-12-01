'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Headphones,
  HelpCircle,
  Loader2,
  MessageCircle,
  MessageSquare,
  PackageSearch,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { BRAND } from '@/src/lib/constants.ts';
import { useToast } from '@/src/components/ToastProvider.tsx';

type PanelMode = 'menu' | 'chat';

export function FloatingSupportWidget() {
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PanelMode>('menu');
  const [quickTrackId, setQuickTrackId] = useState('');

  // Support chat / ticket form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function handleQuickTicket(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'support_ticket',
          category: 'general',
          name,
          phone,
          email,
          subject: 'Support Chat Inquiry',
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          kind: 'error',
          title: 'Could not send message',
          description: data.error || 'Please check your contact fields.',
        });
      } else {
        setSubmittedTicket(data.ticket.ticketNumber);
        showToast({
          kind: 'success',
          title: `Ticket ${data.ticket.ticketNumber} created`,
          description: 'Our 24/7 dispatch support team has received your inquiry.',
        });
        setMessage('');
      }
    } catch {
      showToast({
        kind: 'error',
        title: 'Network error',
        description: `Unable to reach support server. Call ${BRAND.phone} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 font-sans">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="LuxLogix Customer Support"
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#0F1F3D] to-[#1A3260] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-white">24/7 Customer Support</h2>
                <p className="text-[12px] font-medium text-slate-300 mt-0.5 tabular-nums">
                  Pan-India Dispatch Desk · {BRAND.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setMode('menu');
                }}
                aria-label="Close support widget"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/15 active:scale-95 transition-all duration-150"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {mode === 'menu' ? (
                <motion.div
                  key="support-menu"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="p-4 space-y-3 max-h-[70vh] overflow-y-auto"
                >
                  {/* Inline Quick Track */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!quickTrackId.trim()) return;
                      setOpen(false);
                      router.push(`/track?id=${encodeURIComponent(quickTrackId.trim().toUpperCase())}`);
                    }}
                    className="flex gap-2 pb-2.5 border-b border-slate-100"
                  >
                    <input
                      type="text"
                      value={quickTrackId}
                      onChange={(e) => setQuickTrackId(e.target.value.toUpperCase())}
                      placeholder="Tracking ID (LLX-...)"
                      aria-label="Quick tracking ID"
                      className="flex-1 px-3 py-2 text-[14px] font-normal tabular-nums border border-slate-200 rounded-xl focus:outline-none focus:border-[#01A039]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                    >
                      Track
                    </button>
                  </form>

                  <div className="grid grid-cols-1 gap-2">
                    <a
                      href={BRAND.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/70 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-150"
                    >
                      <span className="flex items-center gap-3">
                        <MessageCircle className="w-4 h-4 text-[#01A039] shrink-0" />
                        <span>
                          <span className="block text-[14px] font-semibold text-[#0F1F3D] group-hover:text-[#053317]">WhatsApp Support</span>
                          <span className="block text-[12px] font-normal text-slate-600 mt-0.5 tabular-nums">Message +91 {BRAND.phone}</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150" />
                    </a>

                    <a
                      href={BRAND.phoneHref}
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/70 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-150"
                    >
                      <span className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-[#01A039] shrink-0" />
                        <span>
                          <span className="block text-[14px] font-semibold text-[#0F1F3D] group-hover:text-[#053317]">Call Support</span>
                          <span className="block text-[12px] font-normal text-slate-600 tabular-nums mt-0.5">{BRAND.phone} (24/7 Desk)</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedTicket(null);
                        setMode('chat');
                      }}
                      className="group w-full text-left flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/70 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-150"
                    >
                      <span className="flex items-center gap-3">
                        <MessageSquare className="w-4 h-4 text-[#01A039] shrink-0" />
                        <span>
                          <span className="block text-[14px] font-semibold text-[#0F1F3D] group-hover:text-[#053317]">Live Chat / Send Inquiry</span>
                          <span className="block text-[12px] font-normal text-slate-600 mt-0.5">Submit a tracked message to our support desk</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150" />
                    </button>

                    <Link
                      href="/track"
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/70 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-150"
                    >
                      <span className="flex items-center gap-3">
                        <PackageSearch className="w-4 h-4 text-[#0F1F3D] group-hover:text-[#01A039] shrink-0 transition-colors" />
                        <span>
                          <span className="block text-[14px] font-semibold text-[#0F1F3D] group-hover:text-[#053317]">Track My Order</span>
                          <span className="block text-[12px] font-normal text-slate-600 mt-0.5">View milestones &amp; verified GPS map</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150" />
                    </Link>

                    <Link
                      href="/book"
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4]/70 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-150"
                    >
                      <span className="flex items-center gap-3">
                        <HelpCircle className="w-4 h-4 text-[#0F1F3D] group-hover:text-[#01A039] shrink-0 transition-colors" />
                        <span>
                          <span className="block text-[14px] font-semibold text-[#0F1F3D] group-hover:text-[#053317]">Booking Help &amp; Estimator</span>
                          <span className="block text-[12px] font-normal text-slate-600 mt-0.5">Step-by-step truck &amp; load booking</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#01A039] group-hover:translate-x-0.5 transition-all duration-150" />
                    </Link>

                    <Link
                      href="/contact?category=shipment_complaint#ticket-form"
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-150"
                    >
                      <span className="flex items-center gap-3">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>
                          <span className="block text-[14px] font-semibold text-[#0F1F3D]">Raise a Complaint</span>
                          <span className="block text-[12px] font-normal text-slate-600 mt-0.5">Log a shipment issue or billing ticket</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all duration-150" />
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px]">
                    <Link
                      href="/contact"
                      onClick={() => setOpen(false)}
                      className="font-semibold text-[#017A2B] hover:text-[#053317] hover:underline"
                    >
                      Open Full Support Page →
                    </Link>
                    <Link
                      href="/faq"
                      onClick={() => setOpen(false)}
                      className="font-medium text-slate-500 hover:text-[#017A2B] hover:underline"
                    >
                      View FAQs
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="support-chat"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-[#0F1F3D]">Message Support Desk</p>
                    <button
                      type="button"
                      onClick={() => setMode('menu')}
                      className="px-2 py-1 rounded-lg text-[12px] font-medium text-slate-600 hover:text-[#017A2B] hover:bg-[#F1FAF4] transition-colors"
                    >
                      ← Back
                    </button>
                  </div>

                  {submittedTicket ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2.5 text-[13px]">
                      <p className="font-semibold text-emerald-900">Inquiry Ticket Logged: {submittedTicket}</p>
                      <p className="text-emerald-800 font-normal leading-relaxed">
                        Our operations desk has received your request. For urgent dispatch assistance, call{' '}
                        <a href={BRAND.phoneHref} className="font-semibold underline">{BRAND.phone}</a>.
                      </p>
                      <button
                        type="button"
                        onClick={() => setMode('menu')}
                        className="mt-1 px-3.5 py-2 text-[13px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl active:scale-[0.98] transition-all duration-150"
                      >
                        Back to Support Options
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleQuickTicket} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Mobile Number"
                          className="px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                        />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email"
                          className="px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                        />
                      </div>
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can we help with your pickup, truck, or tracking ID?"
                        className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 min-h-[42px] text-[13px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 rounded-xl active:scale-[0.98] transition-all duration-150"
                      >
                        {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Send Message to Support
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close 24/7 Customer Support' : 'Open 24/7 Customer Support'}
        className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-white text-[14px] font-semibold shadow-xl border border-white/15 transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] ${
          open
            ? 'bg-[#01A039] hover:bg-[#01822E]'
            : 'bg-[#0F1F3D] hover:bg-[#192F57]'
        }`}
      >
        {open ? <X className="w-4 h-4 text-white" /> : <Headphones className="w-4 h-4 text-[#4ADE80]" />}
        <span>24/7 Support</span>
      </button>
    </div>
  );
}
