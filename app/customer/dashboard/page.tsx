'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCircle2,
  Download,
  Headphones,
  Loader2,
  LogOut,
  MapPin,
  Package,
  PackageSearch,
  Plus,
  Receipt,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { useToast } from '@/src/components/ToastProvider.tsx';
import { BRAND, INDIAN_STATES_AND_UTS } from '@/src/lib/constants.ts';
import { CustomSelect } from '@/src/components/CustomSelect.tsx';

type Tab = 'active' | 'history' | 'invoices' | 'addresses' | 'support' | 'notifications' | 'profile';

interface ShipmentRow {
  id: number;
  trackingId: string;
  shipmentType: string;
  vehicleCategory: string;
  pickupCity: string;
  pickupState?: string;
  pickupPincode?: string;
  deliveryCity: string;
  deliveryState?: string;
  deliveryPincode?: string;
  pickupDate: string;
  estimatedDeliveryDate: string;
  totalAmountInr: number;
  status: string;
  paymentStatus: string;
}

interface AddressRow {
  id: number;
  label: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

interface PaymentRow {
  id: number;
  trackingId: string;
  invoiceNumber: string;
  amountInr: number;
  method: string;
  status: string;
  createdAt: string;
}

interface NotifRow {
  id: number;
  title: string;
  message: string;
  trackingId: string | null;
  isRead: boolean;
  createdAt: string;
}

interface TicketRow {
  id: number;
  ticketNumber: string;
  subject: string;
  category: string;
  trackingId: string | null;
  status: string;
  adminReply: string | null;
  createdAt: string;
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, authFetch, signOut } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<Tab>('active');
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<ShipmentRow[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [notifications, setNotifications] = useState<NotifRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [historyFilter, setHistoryFilter] = useState('all');

  // Profile form
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCompany, setProfileCompany] = useState('');
  const [profileGst, setProfileGst] = useState('');

  // Address form
  const [addrLabel, setAddrLabel] = useState('Warehouse');
  const [addrContact, setAddrContact] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Maharashtra');
  const [addrPin, setAddrPin] = useState('');

  // Support ticket form
  const [tktTracking, setTktTracking] = useState('');
  const [tktSubject, setTktSubject] = useState('');
  const [tktMsg, setTktMsg] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([
        authFetch('/api/shipments'),
        authFetch('/api/customer'),
      ]);
      if (sRes.ok) {
        const sJson = await sRes.json();
        setShipments(sJson.shipments || []);
      }
      if (cRes.ok) {
        const cJson = await cRes.json();
        setAddresses(cJson.savedAddresses || []);
        setPayments(cJson.payments || []);
        setNotifications(cJson.notifications || []);
        setTickets(cJson.tickets || []);
        if (cJson.profile) {
          setProfileName(cJson.profile.name || '');
          setProfilePhone(cJson.profile.phone || '');
          setProfileCompany(cJson.profile.companyName || '');
          setProfileGst(cJson.profile.gstNumber || '');
        }
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/customer/login');
      return;
    }
    if (user) {
      void Promise.resolve().then(() => loadData());
    }
  }, [authLoading, user, router, loadData]);

  const activeShipments = useMemo(
    () => shipments.filter((s) => s.status !== 'delivered' && s.status !== 'cancelled'),
    [shipments]
  );

  const deliveredCount = useMemo(
    () => shipments.filter((s) => s.status === 'delivered').length,
    [shipments]
  );

  const filteredHistory = useMemo(
    () => (historyFilter === 'all' ? shipments : shipments.filter((s) => s.status === historyFilter)),
    [shipments, historyFilter]
  );

  function downloadInvoiceDocument(payment: PaymentRow) {
    const matchedShipment = shipments.find((s) => s.trackingId === payment.trackingId);
    const subtotal = Math.round((payment.amountInr / 1.18) * 100) / 100;
    const gstAmount = Math.round((payment.amountInr - subtotal) * 100) / 100;
    const invoiceDate = new Date(payment.createdAt).toLocaleDateString('en-IN');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Tax Invoice ${escapeHtml(payment.invoiceNumber)}</title>
<style>
  body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #0F1F3D; margin: 40px; max-width: 760px; background: #FFFFFF; line-height: 1.6; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0F1F3D; padding-bottom: 16px; }
  .brand { font-family: 'Poppins', 'Inter', sans-serif; font-size: 20px; font-weight: 700; color: #0F1F3D; letter-spacing: -0.02em; }
  .accent { color: #01A039; }
  .meta { font-size: 12px; color: #475569; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 13px; }
  th, td { border: 1px solid #CBD5E1; padding: 10px 12px; text-align: left; }
  th { background: #F8FAFC; color: #0F1F3D; font-weight: 600; }
  .right { text-align: right; font-variant-numeric: tabular-nums; }
  .total { font-weight: 700; font-size: 15px; background: #F8FAFC; color: #0F1F3D; }
  .footer { margin-top: 32px; font-size: 11px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 12px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Lux<span class="accent">Logix</span> Transport &amp; Logistics</div>
      <div class="meta">${escapeHtml(BRAND.subTagline)} · ${escapeHtml(BRAND.email)} · ${escapeHtml(BRAND.phone)}</div>
    </div>
    <div style="text-align:right">
      <div style="font-weight:700;">GST TAX INVOICE</div>
      <div class="meta">Invoice: <strong>${escapeHtml(payment.invoiceNumber)}</strong></div>
      <div class="meta">Date: ${escapeHtml(invoiceDate)}</div>
    </div>
  </div>
  <div style="margin-top:20px; font-size:13px; line-height:1.6;">
    <strong>Billed To:</strong> ${escapeHtml(profileName || user?.name || 'Customer')}<br/>
    ${profileCompany ? `Company: ${escapeHtml(profileCompany)}<br/>` : ''}
    ${profileGst ? `GSTIN: ${escapeHtml(profileGst)}<br/>` : ''}
    Email: ${escapeHtml(user?.email || '')}
  </div>
  <table>
    <thead>
      <tr>
        <th>Tracking ID</th>
        <th>Corridor &amp; Vehicle</th>
        <th>Payment Method</th>
        <th>Status</th>
        <th class="right">Amount (INR)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${escapeHtml(payment.trackingId)}</td>
        <td>${
          matchedShipment
            ? `${escapeHtml(matchedShipment.pickupCity)} to ${escapeHtml(matchedShipment.deliveryCity)} (${escapeHtml(matchedShipment.vehicleCategory)})`
            : 'Logistics Freight Service'
        }</td>
        <td>${escapeHtml(payment.method.toUpperCase())}</td>
        <td>${escapeHtml(payment.status.replace(/_/g, ' '))}</td>
        <td class="right">₹${subtotal.toLocaleString('en-IN')}</td>
      </tr>
      <tr>
        <td colspan="4" class="right">GST (18%)</td>
        <td class="right">₹${gstAmount.toLocaleString('en-IN')}</td>
      </tr>
      <tr class="total">
        <td colspan="4" class="right">Total Paid / Payable</td>
        <td class="right">₹${payment.amountInr.toLocaleString('en-IN')}</td>
      </tr>
    </tbody>
  </table>
  <div class="footer">
    System-generated invoice from LuxLogix (${escapeHtml(BRAND.domain)}). Thank you for shipping across India with us.
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payment.invoiceNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast({
      kind: 'success',
      title: 'Invoice Downloaded',
      description: `Saved ${payment.invoiceNumber}.html`,
    });
  }

  async function cancelShipment(trackingId: string) {
    const confirmed = await confirmAction({
      title: `Cancel shipment ${trackingId}?`,
      description: 'This cancels the pickup request immediately. Only unpicked orders can be cancelled.',
      confirmLabel: 'Yes, Cancel Shipment',
      cancelLabel: 'Keep Booking',
      destructive: true,
    });
    if (!confirmed) return;

    const res = await authFetch(`/api/shipments/${encodeURIComponent(trackingId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ action: 'cancel', reason: 'Cancelled from Customer Dashboard' }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast({ kind: 'success', title: 'Shipment Cancelled', description: `Order ${trackingId} cancelled.` });
      await loadData();
    } else {
      showToast({ kind: 'error', title: 'Cancellation Failed', description: data.error || 'Could not cancel shipment.' });
    }
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await authFetch('/api/customer', {
      method: 'POST',
      body: JSON.stringify({
        action: 'add_address',
        label: addrLabel,
        contactName: addrContact,
        contactPhone: addrPhone,
        addressLine: addrLine,
        city: addrCity,
        state: addrState,
        pincode: addrPin,
      }),
    });
    if (res.ok) {
      setAddrContact('');
      setAddrPhone('');
      setAddrLine('');
      setAddrCity('');
      setAddrPin('');
      showToast({ kind: 'success', title: 'Address Saved', description: `${addrLabel} added to your address book.` });
      await loadData();
    } else {
      showToast({ kind: 'error', title: 'Could not save address', description: 'Verify PIN code and required fields.' });
    }
  }

  async function deleteAddress(id: number, label: string) {
    const confirmed = await confirmAction({
      title: `Remove "${label}"?`,
      description: 'This saved address will be deleted from your address book.',
      confirmLabel: 'Delete Address',
      cancelLabel: 'Cancel',
      destructive: true,
    });
    if (!confirmed) return;
    await authFetch(`/api/customer?addressId=${id}`, { method: 'DELETE' });
    showToast({ kind: 'info', title: 'Address Removed' });
    await loadData();
  }

  async function handleProfileUpdate(e: React.FormEvent) {
    e.preventDefault();
    const res = await authFetch('/api/customer', {
      method: 'PATCH',
      body: JSON.stringify({
        action: 'update_profile',
        name: profileName,
        phone: profilePhone,
        companyName: profileCompany,
        gstNumber: profileGst,
      }),
    });
    if (res.ok) {
      showToast({ kind: 'success', title: 'Profile Saved', description: 'Your account & GST profile was updated.' });
    } else {
      showToast({ kind: 'error', title: 'Update Failed', description: 'Could not save profile changes.' });
    }
  }

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const res = await authFetch('/api/support', {
      method: 'POST',
      body: JSON.stringify({
        type: 'support_ticket',
        category: tktTracking ? 'shipment_complaint' : 'general',
        name: profileName || user.name,
        email: user.email,
        phone: profilePhone || '9354891393',
        trackingId: tktTracking || undefined,
        subject: tktSubject,
        message: tktMsg,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTktTracking('');
      setTktSubject('');
      setTktMsg('');
      showToast({
        kind: 'success',
        title: 'Support Ticket Submitted',
        description: data.referenceNumber ? `Reference: ${data.referenceNumber}` : undefined,
      });
      await loadData();
    } else {
      showToast({ kind: 'error', title: 'Submission Failed', description: 'Please verify ticket fields.' });
    }
  }

  async function markNotifsRead() {
    await authFetch('/api/customer', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'mark_notifications_read' }),
    });
    showToast({ kind: 'info', title: 'Notifications Marked Read' });
    await loadData();
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-[15px] text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading Customer Dashboard...
      </div>
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="bg-slate-50 min-h-screen py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Customer Header Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-[12px] font-medium text-[#017A2B]">Customer Workspace</p>
            <h1 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.12] text-[#0F1F3D] mt-1">Welcome, {user.name}</h1>
            <p className="text-[13px] text-slate-600 mt-1">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" /> Book New Shipment
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-[14px] font-semibold text-[#0F1F3D] bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <PackageSearch className="w-4 h-4" /> Track Shipment
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.push('/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-[13px] font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Summary Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-[12px] font-medium text-slate-600">Active Shipments</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-[#017A2B] mt-1.5">
              {activeShipments.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-[12px] font-medium text-slate-600">Total Bookings</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-[#0F1F3D] mt-1.5">
              {shipments.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-[12px] font-medium text-slate-600">Delivered Orders</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-emerald-700 mt-1.5">
              {deliveredCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-[12px] font-medium text-slate-600">Saved Addresses</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-[#0F1F3D] mt-1.5">
              {addresses.length}
            </p>
          </div>
        </div>

        {/* Clear Tab Bar */}
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          {[
            { id: 'active', label: `Active Shipments (${activeShipments.length})`, icon: Package },
            { id: 'history', label: `Booking History (${shipments.length})`, icon: PackageSearch },
            { id: 'invoices', label: `Payments & Invoices (${payments.length})`, icon: Receipt },
            { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
            { id: 'support', label: `Customer Support (${tickets.length})`, icon: Headphones },
            { id: 'notifications', label: `Alerts (${unreadNotifs})`, icon: Bell },
            { id: 'profile', label: 'My Profile', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as Tab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] text-[13px] font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  tab === item.id ? 'bg-[#0F1F3D] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-3 animate-pulse">
            <div className="h-5 bg-slate-200 rounded w-1/4" />
            <div className="h-10 bg-slate-100 rounded w-full" />
            <div className="h-10 bg-slate-100 rounded w-full" />
          </div>
        ) : (
          <>
            {/* ACTIVE SHIPMENTS */}
            {tab === 'active' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Active Shipments</h2>
                    <p className="text-[13px] text-slate-600 mt-0.5">Ongoing orders currently scheduled or in transit across India.</p>
                  </div>
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Shipment
                  </Link>
                </div>

                {activeShipments.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <p className="text-[15px] text-slate-600">You have no active shipments in transit right now.</p>
                    <div className="flex justify-center gap-3">
                      <Link
                        href="/book"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl"
                      >
                        Book a Shipment
                      </Link>
                      {shipments.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setTab('history')}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-semibold text-[#0F1F3D] border border-slate-200 hover:bg-slate-50 rounded-xl"
                        >
                          View Past Bookings
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeShipments.map((s) => (
                      <div
                        key={s.id}
                        className="border border-slate-200 rounded-xl p-4 space-y-3 hover:border-[#01A039] transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[15px] font-semibold tabular-nums text-[#0F1F3D]">{s.trackingId}</p>
                            <p className="text-[13px] text-slate-600 mt-0.5">
                              {s.pickupCity} → {s.deliveryCity} · {s.vehicleCategory}
                            </p>
                          </div>
                          <span className="text-[12px] font-semibold capitalize text-[#017A2B]">
                            {s.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-500 border-t border-slate-100 pt-2.5">
                          <span>Est. Delivery: <strong className="font-semibold tabular-nums text-[#0F1F3D]">{s.estimatedDeliveryDate}</strong></span>
                          <span className="font-semibold text-[#0F1F3D] tabular-nums">
                            ₹{s.totalAmountInr.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            href={`/track?id=${s.trackingId}`}
                            className="flex-1 text-center px-3 py-2 text-[13px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-lg"
                          >
                            Track Order
                          </Link>
                          {['order_booked', 'pickup_scheduled'].includes(s.status) && (
                            <button
                              type="button"
                              onClick={() => void cancelShipment(s.trackingId)}
                              className="px-3 py-2 text-[13px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BOOKING HISTORY */}
            {tab === 'history' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Complete Booking History</h2>
                  <CustomSelect
                    size="sm"
                    ariaLabel="Filter booking history by status"
                    className="w-48"
                    value={historyFilter}
                    onChange={setHistoryFilter}
                    options={[
                      { value: 'all', label: 'All Statuses' },
                      { value: 'order_booked', label: 'Order Booked' },
                      { value: 'pickup_scheduled', label: 'Pickup Scheduled' },
                      { value: 'in_transit', label: 'In Transit' },
                      { value: 'delivered', label: 'Delivered' },
                      { value: 'cancelled', label: 'Cancelled' },
                    ]}
                  />
                </div>

                {filteredHistory.length === 0 ? (
                  <p className="text-[15px] text-slate-600 py-8 text-center">No shipments found for this status filter.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-slate-50 border-y border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-3 px-3 font-semibold">Tracking ID</th>
                          <th className="py-3 px-3 font-semibold">Route</th>
                          <th className="py-3 px-3 font-semibold">Vehicle</th>
                          <th className="py-3 px-3 font-semibold">Status</th>
                          <th className="py-3 px-3 font-semibold text-right">Amount</th>
                          <th className="py-3 px-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredHistory.map((s) => {
                          const inv = payments.find((p) => p.trackingId === s.trackingId);
                          return (
                            <tr key={s.id} className="hover:bg-slate-50">
                              <td className="py-3 px-3 font-semibold tabular-nums text-[#0F1F3D]">{s.trackingId}</td>
                              <td className="py-3 px-3">{s.pickupCity} → {s.deliveryCity}</td>
                              <td className="py-3 px-3 text-slate-600">{s.vehicleCategory}</td>
                              <td className="py-3 px-3 capitalize font-medium text-[#017A2B]">
                                {s.status.replace(/_/g, ' ')}
                              </td>
                              <td className="py-3 px-3 tabular-nums font-medium text-right">
                                ₹{s.totalAmountInr.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-3 text-right space-x-3 whitespace-nowrap">
                                <Link
                                  href={`/track?id=${s.trackingId}`}
                                  className="font-semibold text-[#0F1F3D] hover:text-[#017A2B]"
                                >
                                  Track
                                </Link>
                                {inv && (
                                  <button
                                    type="button"
                                    onClick={() => downloadInvoiceDocument(inv)}
                                    className="font-semibold text-[#017A2B] hover:underline"
                                  >
                                    Invoice
                                  </button>
                                )}
                                {['order_booked', 'pickup_scheduled'].includes(s.status) && (
                                  <button
                                    type="button"
                                    onClick={() => void cancelShipment(s.trackingId)}
                                    className="font-semibold text-red-600 hover:underline"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* PAYMENT HISTORY & DOWNLOADABLE INVOICES */}
            {tab === 'invoices' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <div>
                  <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Payment History &amp; Tax Invoices</h2>
                  <p className="text-[13px] text-slate-500 mt-0.5">Download itemized GST tax invoices for any completed or COD booking.</p>
                </div>
                {payments.length === 0 ? (
                  <p className="text-[15px] text-slate-600 py-8 text-center">No payment receipts generated yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-slate-50 border-y border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-3 px-3 font-semibold">Invoice No</th>
                          <th className="py-3 px-3 font-semibold">Tracking ID</th>
                          <th className="py-3 px-3 font-semibold">Method</th>
                          <th className="py-3 px-3 font-semibold">Status</th>
                          <th className="py-3 px-3 font-semibold text-right">Amount</th>
                          <th className="py-3 px-3 font-semibold text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50">
                            <td className="py-3 px-3 font-semibold tabular-nums text-[#0F1F3D]">{p.invoiceNumber}</td>
                            <td className="py-3 px-3 tabular-nums">{p.trackingId}</td>
                            <td className="py-3 px-3 uppercase">{p.method}</td>
                            <td className="py-3 px-3 capitalize text-emerald-700 font-medium">
                              {p.status.replace(/_/g, ' ')}
                            </td>
                            <td className="py-3 px-3 tabular-nums font-medium text-right">
                              ₹{p.amountInr.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => downloadInvoiceDocument(p)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-semibold text-[#0F1F3D] border border-slate-300 rounded-lg hover:border-[#01A039] hover:text-[#017A2B]"
                              >
                                <Download className="w-3.5 h-3.5" /> Download
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* SAVED ADDRESSES */}
            {tab === 'addresses' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveAddress}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm"
                >
                  <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Add Pickup / Delivery Address</h2>
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (e.g. Mumbai Warehouse)"
                    className="w-full px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={addrContact}
                      onChange={(e) => setAddrContact(e.target.value)}
                      placeholder="Contact Name"
                      className="px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                    />
                    <input
                      type="tel"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="Phone"
                      className="px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={addrLine}
                    onChange={(e) => setAddrLine(e.target.value)}
                    placeholder="Street / Building"
                    className="w-full px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="6-Digit PIN"
                      className="px-3 py-2.5 text-[15px] tabular-nums border border-slate-300 rounded-xl"
                    />
                  </div>
                  <CustomSelect
                    ariaLabel="Address State or UT"
                    value={addrState}
                    onChange={setAddrState}
                    options={INDIAN_STATES_AND_UTS.map((s) => ({ value: s, label: s }))}
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 min-h-[44px] text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
                  >
                    Save Address
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
                  <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Saved Address Book</h2>
                  {addresses.length === 0 ? (
                    <p className="text-[15px] text-slate-600">No saved addresses yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {addresses.map((a) => (
                        <div key={a.id} className="py-3 flex items-start justify-between gap-4">
                          <div className="text-[13px] space-y-0.5">
                            <p className="font-semibold text-[#0F1F3D] text-[15px]">{a.label}</p>
                            <p className="text-slate-700">
                              {a.contactName} · {a.contactPhone}
                            </p>
                            <p className="text-slate-600">
                              {a.addressLine}, {a.city}, {a.state} -{' '}
                              <span className="tabular-nums font-medium">{a.pincode}</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void deleteAddress(a.id, a.label)}
                            aria-label={`Remove ${a.label}`}
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CUSTOMER SUPPORT */}
            {tab === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleCreateTicket}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm"
                >
                  <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Raise Support Ticket / Complaint</h2>
                  <input
                    type="text"
                    value={tktTracking}
                    onChange={(e) => setTktTracking(e.target.value.toUpperCase())}
                    placeholder="Tracking ID (Optional)"
                    className="w-full px-3 py-2.5 text-[15px] tabular-nums border border-slate-300 rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={tktSubject}
                    onChange={(e) => setTktSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                  <textarea
                    rows={3}
                    required
                    value={tktMsg}
                    onChange={(e) => setTktMsg(e.target.value)}
                    placeholder="Describe your shipment issue or billing question"
                    className="w-full px-3 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 min-h-[44px] text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
                  >
                    Submit Ticket
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">My Support Tickets</h2>
                    <a
                      href={BRAND.phoneHref}
                      className="text-[13px] font-semibold text-[#017A2B] hover:underline"
                    >
                      Call Desk: {BRAND.phone}
                    </a>
                  </div>
                  {tickets.length === 0 ? (
                    <p className="text-[15px] text-slate-600">No support tickets filed yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {tickets.map((t) => (
                        <div key={t.id} className="py-3 text-[13px] space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold tabular-nums text-[#0F1F3D] inline-flex items-center gap-1.5">
                              <Ticket className="w-3.5 h-3.5 text-[#01A039]" />
                              {t.ticketNumber}
                            </span>
                            <span className="capitalize font-semibold text-emerald-700">{t.status}</span>
                          </div>
                          <p className="font-semibold text-[15px] text-[#0F1F3D]">{t.subject}</p>
                          {t.adminReply && (
                            <p className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-slate-700 leading-[1.55]">
                              <strong>Support Reply:</strong> {t.adminReply}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* NOTIFICATIONS */}
            {tab === 'notifications' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Shipment Alerts</h2>
                  {unreadNotifs > 0 && (
                    <button
                      type="button"
                      onClick={() => void markNotifsRead()}
                      className="text-[13px] font-semibold text-[#017A2B] hover:underline"
                    >
                      Mark All Read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="text-[15px] text-slate-600">No shipment alerts yet.</p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {notifications.map((n) => (
                      <div key={n.id} className="py-3 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-[15px] font-semibold text-[#0F1F3D] inline-flex items-center gap-1.5">
                            {!n.isRead && <CheckCircle2 className="w-4 h-4 text-[#01A039]" />}
                            {n.title}
                          </p>
                          <p className="text-[14px] text-slate-600 leading-[1.6]">{n.message}</p>
                        </div>
                        <span className="text-[12px] text-slate-500 whitespace-nowrap tabular-nums">
                          {new Date(n.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE */}
            {tab === 'profile' && (
              <form
                onSubmit={handleProfileUpdate}
                className="max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
              >
                <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Account &amp; GST Profile</h2>
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">Company / Trade Name</label>
                  <input
                    type="text"
                    value={profileCompany}
                    onChange={(e) => setProfileCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-[15px] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">GSTIN Number</label>
                  <input
                    type="text"
                    value={profileGst}
                    onChange={(e) => setProfileGst(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 text-[15px] tabular-nums border border-slate-300 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[44px] text-[14px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
                >
                  Save Profile Changes
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
