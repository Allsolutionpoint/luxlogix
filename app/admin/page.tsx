'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BadgeIndianRupee,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Loader2,
  LogOut,
  MapPin,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { INDIAN_STATES_AND_UTS, SHIPMENT_STATUS_STAGES, VEHICLE_CATEGORIES } from '@/src/lib/constants.ts';
import { CustomSelect } from '@/src/components/CustomSelect.tsx';

type AdminTab =
  | 'orders'
  | 'drivers'
  | 'vehicles'
  | 'service_areas'
  | 'pricing'
  | 'payments'
  | 'support'
  | 'customers_logs';

interface Kpis {
  totalBookings: number;
  totalRevenueInr: number;
  activeShipments: number;
  deliveredOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  registeredCustomers: number;
  registeredDrivers: number;
}

interface ShipmentRow {
  id: number;
  trackingId: string;
  pickupCity: string;
  pickupState: string;
  pickupPincode: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  serviceType: string;
  vehicleCategory: string;
  weightKg: number;
  totalAmountInr: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  assignedDriverId: number | null;
  assignedVehicleId: number | null;
  driverAcceptStatus: string | null;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  createdAt: string;
}

interface DriverRow {
  id: number;
  userUid: string;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  licenceNumber: string;
  vehicleType: string;
  vehicleRegNumber: string;
  idDocumentRef: string | null;
  licenceDocName: string | null;
  vehicleDocName: string | null;
  verificationStatus: string;
  availabilityStatus: string;
  gpsConsent: boolean;
  totalEarningsInr: number;
  createdAt: string;
}

interface VehicleRow {
  id: number;
  registrationNumber: string;
  category: string;
  capacityKg: number;
  volumeCft: number;
  baseRateInr: number;
  perKmRateInr: number;
  status: string;
  currentCity: string;
}

interface ServiceAreaRow {
  id: number;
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

interface PricingRuleRow {
  id: number;
  vehicleCategory: string;
  baseFareInr: number;
  perKmInr: number;
  perKgInr: number;
  expressMultiplier: number;
  gstPercent: number;
}

interface PaymentRow {
  id: number;
  shipmentId: number;
  trackingId: string;
  invoiceNumber: string;
  amountInr: number;
  method: string;
  gateway: string;
  status: string;
  refundAmountInr: number | null;
  refundReason: string | null;
  createdAt: string;
}

interface TicketRow {
  id: number;
  ticketNumber: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  trackingId: string | null;
  subject: string;
  message: string;
  status: string;
  adminReply: string | null;
  createdAt: string;
}

interface PartnerAppRow {
  id: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  partnershipType: string;
  monthlyVolume: string;
  status: string;
  createdAt: string;
}

interface CustomerRow {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  companyName: string | null;
  createdAt: string;
}

interface AuditLogRow {
  id: number;
  actorUid: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata: string | null;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading, authFetch, signOut } = useAuth();

  const [tab, setTab] = useState<AdminTab>('orders');
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [shipments, setShipments] = useState<ShipmentRow[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
  const [serviceAreas, setServiceAreas] = useState<ServiceAreaRow[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRuleRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [partners, setPartners] = useState<PartnerAppRow[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Order action selections per shipment ID
  const [assignDriverMap, setAssignDriverMap] = useState<Record<number, string>>({});
  const [assignVehicleMap, setAssignVehicleMap] = useState<Record<number, string>>({});
  const [statusUpdateMap, setStatusUpdateMap] = useState<Record<number, string>>({});
  const [statusLocationMap, setStatusLocationMap] = useState<Record<number, string>>({});

  // Ticket reply draft
  const [ticketReplyMap, setTicketReplyMap] = useState<Record<number, string>>({});

  // Pricing edits
  const [pricingDrafts, setPricingDrafts] = useState<Record<number, PricingRuleRow>>({});

  // Add PIN form
  const [newPin, setNewPin] = useState({
    pincode: '',
    city: '',
    state: 'Delhi',
    zone: 'North',
    hubName: '',
    estimatedDaysBase: 2,
  });

  // Add Vehicle form
  const [newVehicle, setNewVehicle] = useState({
    registrationNumber: '',
    category: '14 Feet Truck',
    capacityKg: 4000,
    volumeCft: 620,
    baseRateInr: 2200,
    perKmRateInr: 36,
    currentCity: 'New Delhi',
  });

  const loadConsole = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/admin');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load administrator data.');
      } else {
        setKpis(data.kpis);
        setShipments(data.shipments || []);
        setDrivers(data.drivers || []);
        setVehicles(data.vehicles || []);
        setServiceAreas(data.serviceAreas || []);
        setPricingRules(data.pricingRules || []);
        const draftMap: Record<number, PricingRuleRow> = {};
        for (const r of data.pricingRules || []) {
          draftMap[r.id] = { ...r };
        }
        setPricingDrafts(draftMap);
        setPayments(data.payments || []);
        setTickets(data.tickets || []);
        setPartners(data.partnerApplications || []);
        setCustomers(data.customers || []);
        setAuditLogs(data.auditLogs || []);
      }
    } catch {
      setError('Unable to reach administration backend.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user?.role === 'admin') {
      void Promise.resolve().then(() => loadConsole());
    } else if (!authLoading) {
      void Promise.resolve().then(() => setLoading(false));
    }
  }, [user, authLoading, loadConsole]);

  const approvedDrivers = useMemo(
    () => drivers.filter((d) => d.verificationStatus === 'approved'),
    [drivers]
  );

  const filteredShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shipments.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (dateFrom) {
        const d = new Date(s.createdAt);
        if (d < new Date(dateFrom)) return false;
      }
      if (dateTo) {
        const d = new Date(s.createdAt);
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      if (!q) return true;
      return (
        s.trackingId.toLowerCase().includes(q) ||
        s.pickupCity.toLowerCase().includes(q) ||
        s.deliveryCity.toLowerCase().includes(q) ||
        s.senderName.toLowerCase().includes(q) ||
        s.receiverName.toLowerCase().includes(q) ||
        s.pickupPincode.includes(q) ||
        s.deliveryPincode.includes(q)
      );
    });
  }, [shipments, searchQuery, statusFilter, dateFrom, dateTo]);

  const filteredAreas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return serviceAreas;
    return serviceAreas.filter(
      (a) =>
        a.pincode.includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.state.toLowerCase().includes(q) ||
        a.zone.toLowerCase().includes(q)
    );
  }, [serviceAreas, searchQuery]);

  // Order status distribution for analytics bar visualization
  const statusSummary = useMemo(() => {
    const total = Math.max(1, shipments.length);
    const counts = {
      booked: shipments.filter((s) => s.status === 'order_booked' || s.status === 'pickup_scheduled').length,
      inTransit: shipments.filter((s) =>
        ['driver_assigned', 'shipment_picked_up', 'in_transit', 'reached_sorting_hub', 'out_for_delivery'].includes(s.status)
      ).length,
      delivered: shipments.filter((s) => s.status === 'delivered').length,
      cancelled: shipments.filter((s) => s.status === 'cancelled').length,
    };
    return {
      total: shipments.length,
      items: [
        { label: 'Booked / Scheduled', count: counts.booked, pct: Math.round((counts.booked / total) * 100), color: 'bg-blue-500' },
        { label: 'Active Transit', count: counts.inTransit, pct: Math.round((counts.inTransit / total) * 100), color: 'bg-[#01A039]' },
        { label: 'Delivered', count: counts.delivered, pct: Math.round((counts.delivered / total) * 100), color: 'bg-emerald-600' },
        { label: 'Cancelled', count: counts.cancelled, pct: Math.round((counts.cancelled / total) * 100), color: 'bg-red-500' },
      ],
    };
  }, [shipments]);

  async function runAdminPatch(payload: Record<string, unknown>, successMsg: string) {
    setActionBusy(true);
    setFeedback('');
    setError('');
    try {
      const res = await authFetch('/api/admin', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Update failed.');
      } else {
        setFeedback(successMsg);
        await loadConsole();
      }
    } catch {
      setError('Network error performing administrator update.');
    } finally {
      setActionBusy(false);
    }
  }

  async function runAdminPost(payload: Record<string, unknown>, successMsg: string) {
    setActionBusy(true);
    setFeedback('');
    setError('');
    try {
      const res = await authFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Operation failed.');
      } else {
        setFeedback(successMsg);
        await loadConsole();
      }
    } catch {
      setError('Network error performing administrator action.');
    } finally {
      setActionBusy(false);
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#0F1F3D]" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto my-20 p-8 border border-slate-200 rounded-2xl bg-white text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#0F1F3D] mx-auto" />
        <h1 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Administrator Authorization Required</h1>
        <p className="text-[15px] leading-[1.6] text-slate-600">
          Sign in with an authorized administrator account or control-tower passcode to manage fleet dispatch, driver KYC, tariffs, and refunds.
        </p>
        <Link
          href="/admin/login"
          className="inline-flex items-center justify-center px-5 py-2.5 text-[14px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#01A039] rounded-lg transition-colors"
        >
          Go to Admin Login
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div>
            <p className="text-[12px] font-medium text-[#017A2B]">LuxLogix Pan-India Control Tower</p>
            <h1 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.12] text-[#0F1F3D] mt-1">Operations &amp; Fleet Administration</h1>
            <p className="text-[13px] text-slate-600 mt-1">Signed in as {user.name} ({user.email})</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadConsole}
              disabled={loading || actionBusy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-[#0F1F3D] border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-red-700 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {feedback && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] font-medium px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-[13px] font-medium px-4 py-3 rounded-xl flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 8 KPI Cards */}
        {kpis && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { label: 'Total Bookings', value: kpis.totalBookings.toLocaleString('en-IN') },
              { label: 'Net Revenue', value: `₹${kpis.totalRevenueInr.toLocaleString('en-IN')}` },
              { label: 'Active Shipments', value: kpis.activeShipments.toLocaleString('en-IN') },
              { label: 'Delivered', value: kpis.deliveredOrders.toLocaleString('en-IN') },
              { label: 'Pending Booked', value: kpis.pendingOrders.toLocaleString('en-IN') },
              { label: 'Cancelled', value: kpis.cancelledOrders.toLocaleString('en-IN') },
              { label: 'Customers', value: kpis.registeredCustomers.toLocaleString('en-IN') },
              { label: 'Drivers', value: kpis.registeredDrivers.toLocaleString('en-IN') },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-3.5">
                <p className="text-[12px] font-medium text-slate-600 truncate">{kpi.label}</p>
                <p className="font-heading text-[18px] sm:text-[20px] font-bold text-[#0F1F3D] mt-1 tabular-nums">{kpi.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pipeline Analytics Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#01A039]" />
              <h2 className="text-[16px] font-semibold text-[#0F1F3D]">Live Shipment Pipeline Breakdown</h2>
            </div>
            <span className="text-[12px] font-medium text-slate-500 tabular-nums">
              {statusSummary.total} total consignments in database
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {statusSummary.items.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-slate-600 font-medium">{item.label}</span>
                  <span className="font-semibold text-[#0F1F3D] tabular-nums">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5">
          {(
            [
              { id: 'orders', label: 'Orders & Dispatch', icon: PackageCheck },
              { id: 'drivers', label: 'Driver KYC', icon: Users },
              { id: 'vehicles', label: 'Fleet Vehicles', icon: Truck },
              { id: 'service_areas', label: 'PIN Service Areas', icon: MapPin },
              { id: 'pricing', label: 'Pricing Rules', icon: BadgeIndianRupee },
              { id: 'payments', label: 'Payments & Refunds', icon: CreditCard },
              { id: 'support', label: 'Tickets & Partners', icon: ClipboardList },
              { id: 'customers_logs', label: 'Customers & Audit', icon: Activity },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  tab === t.id ? 'bg-[#0F1F3D] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDERS & DISPATCH */}
        {tab === 'orders' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Orders, Driver Assignment &amp; Milestone Control</h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tracking ID, city, PIN..."
                    className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <CustomSelect
                  size="xs"
                  ariaLabel="Filter Orders by Status"
                  className="w-44"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: 'all', label: 'All Statuses' },
                    ...SHIPMENT_STATUS_STAGES.map((st) => ({ value: st.key, label: st.label })),
                    { value: 'cancelled', label: 'Cancelled' },
                  ]}
                />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Filter from date"
                  className="px-2 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Filter to date"
                  className="px-2 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {filteredShipments.length === 0 ? (
              <p className="text-[15px] text-slate-500 py-8 text-center">No shipments match your current filters.</p>
            ) : (
              <div className="space-y-3">
                {filteredShipments.map((s) => (
                  <div key={s.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/track?id=${s.trackingId}`} className="text-[15px] font-semibold tabular-nums text-[#0F1F3D] hover:underline">
                            {s.trackingId}
                          </Link>
                          <span className="text-[12px] font-semibold capitalize text-[#017A2B]">{s.status.replace(/_/g, ' ')}</span>
                          <span className="text-[12px] text-slate-500">· {s.serviceType} · {s.vehicleCategory}</span>
                        </div>
                        <p className="text-[13px] text-slate-600 mt-1">
                          {s.pickupCity} ({s.pickupPincode}) → {s.deliveryCity} ({s.deliveryPincode}) · {s.weightKg} kg · Sender: {s.senderName} ({s.senderPhone})
                        </p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="font-heading text-[16px] font-bold text-[#0F1F3D] tabular-nums">₹{s.totalAmountInr.toLocaleString('en-IN')}</p>
                        <p className="text-[12px] text-slate-500 capitalize">
                          {s.paymentMethod.toUpperCase()} · {s.paymentStatus.replace(/_/g, ' ')}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      {/* Assign Driver + Vehicle */}
                      <div className="flex flex-wrap items-center gap-2">
                        <CustomSelect
                          size="xs"
                          ariaLabel={`Assign driver for ${s.trackingId}`}
                          className="flex-1 min-w-[180px]"
                          value={assignDriverMap[s.id] ?? (s.assignedDriverId ? String(s.assignedDriverId) : '')}
                          onChange={(val) => setAssignDriverMap((prev) => ({ ...prev, [s.id]: val }))}
                          placeholder="Select Approved Driver"
                          options={[
                            { value: '', label: 'Select Approved Driver' },
                            ...approvedDrivers.map((d) => ({
                              value: String(d.id),
                              label: `${d.fullName} (${d.city} · ${d.vehicleType})`,
                            })),
                          ]}
                        />
                        <CustomSelect
                          size="xs"
                          ariaLabel={`Assign vehicle for ${s.trackingId}`}
                          className="min-w-[160px]"
                          value={assignVehicleMap[s.id] ?? (s.assignedVehicleId ? String(s.assignedVehicleId) : '')}
                          onChange={(val) => setAssignVehicleMap((prev) => ({ ...prev, [s.id]: val }))}
                          placeholder="Optional Fleet Unit"
                          options={[
                            { value: '', label: 'Optional Fleet Unit' },
                            ...vehicles.map((v) => ({
                              value: String(v.id),
                              label: `${v.registrationNumber} (${v.category})`,
                            })),
                          ]}
                        />
                        <button
                          type="button"
                          disabled={actionBusy || !(assignDriverMap[s.id] || s.assignedDriverId)}
                          onClick={() =>
                            runAdminPatch(
                              {
                                action: 'assign_driver',
                                shipmentId: s.id,
                                driverId: Number(assignDriverMap[s.id] || s.assignedDriverId),
                                vehicleId: assignVehicleMap[s.id] ? Number(assignVehicleMap[s.id]) : null,
                              },
                              `Driver assigned to ${s.trackingId}.`
                            )
                          }
                          className="px-3.5 py-2 min-h-[34px] text-xs font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-lg disabled:opacity-40 active:scale-[0.98] transition-all duration-150"
                        >
                          Assign Driver
                        </button>
                      </div>

                      {/* Update Shipment Milestone */}
                      <div className="flex flex-wrap items-center gap-2">
                        <CustomSelect
                          size="xs"
                          ariaLabel={`Update milestone for ${s.trackingId}`}
                          className="min-w-[160px]"
                          value={statusUpdateMap[s.id] ?? s.status}
                          onChange={(val) => setStatusUpdateMap((prev) => ({ ...prev, [s.id]: val }))}
                          options={[
                            ...SHIPMENT_STATUS_STAGES.map((st) => ({ value: st.key, label: st.label })),
                            { value: 'cancelled', label: 'Cancelled' },
                          ]}
                        />
                        <input
                          type="text"
                          value={statusLocationMap[s.id] ?? ''}
                          onChange={(e) => setStatusLocationMap((prev) => ({ ...prev, [s.id]: e.target.value }))}
                          placeholder="Sorting hub / city"
                          className="flex-1 min-w-[120px] px-2.5 py-1.5 min-h-[34px] text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
                        />
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() =>
                            runAdminPatch(
                              {
                                action: 'update_shipment_status',
                                shipmentId: s.id,
                                status: statusUpdateMap[s.id] || s.status,
                                locationLabel: statusLocationMap[s.id] || `${s.pickupCity} Operations Hub`,
                              },
                              `Status updated for ${s.trackingId}.`
                            )
                          }
                          className="px-3.5 py-2 min-h-[34px] text-xs font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-lg disabled:opacity-40 active:scale-[0.98] transition-all duration-150"
                        >
                          Update Status
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DRIVER KYC & APPROVAL */}
        {tab === 'drivers' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Registered Drivers &amp; KYC Verification</h2>
            {drivers.length === 0 ? (
              <p className="text-[15px] text-slate-500 py-8 text-center">No driver applications submitted yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {drivers.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[16px] font-semibold text-[#0F1F3D]">{d.fullName}</h3>
                        <p className="text-[13px] text-slate-600">{d.city}, {d.state} · {d.mobile}</p>
                        <p className="text-[12px] text-slate-500">{d.email}</p>
                      </div>
                      <span
                        className={`text-[12px] font-semibold uppercase ${
                          d.verificationStatus === 'approved'
                            ? 'text-emerald-700'
                            : d.verificationStatus === 'rejected'
                            ? 'text-red-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {d.verificationStatus}
                      </span>
                    </div>
                    <div className="text-[13px] text-slate-700 bg-slate-50 rounded-lg p-3 space-y-1 tabular-nums">
                      <p>Vehicle: {d.vehicleType} ({d.vehicleRegNumber})</p>
                      <p>Licence: {d.licenceNumber}</p>
                      <p>ID Ref: {d.idDocumentRef || 'Not supplied'}</p>
                      <p>Docs: {[d.licenceDocName, d.vehicleDocName].filter(Boolean).join(', ') || 'Pending upload'}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={actionBusy || d.verificationStatus === 'approved'}
                        onClick={() =>
                          runAdminPatch(
                            { action: 'verify_driver', driverId: d.id, status: 'approved' },
                            `${d.fullName} approved for fleet dispatch.`
                          )
                        }
                        className="px-3.5 py-1.5 text-[13px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-40"
                      >
                        Approve Driver
                      </button>
                      <button
                        type="button"
                        disabled={actionBusy || d.verificationStatus === 'rejected'}
                        onClick={() =>
                          runAdminPatch(
                            { action: 'verify_driver', driverId: d.id, status: 'rejected' },
                            `${d.fullName} marked as rejected.`
                          )
                        }
                        className="px-3.5 py-1.5 text-[13px] font-semibold text-red-700 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-40"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FLEET VEHICLES */}
        {tab === 'vehicles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 overflow-x-auto">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Active Commercial Fleet Units ({vehicles.length})</h2>
              <table className="w-full text-[13px] text-left">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Reg Number</th>
                    <th className="py-2 pr-3 font-semibold">Category</th>
                    <th className="py-2 pr-3 font-semibold">Capacity</th>
                    <th className="py-2 pr-3 font-semibold">Hub City</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vehicles.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums text-[#0F1F3D]">{v.registrationNumber}</td>
                      <td className="py-2.5 pr-3">{v.category}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{v.capacityKg} kg</td>
                      <td className="py-2.5 pr-3">{v.currentCity}</td>
                      <td className="py-2.5 pr-3">
                        <CustomSelect
                          size="xs"
                          ariaLabel={`Status for ${v.registrationNumber}`}
                          className="w-36"
                          value={v.status}
                          disabled={actionBusy}
                          onChange={(val) =>
                            runAdminPatch(
                              { action: 'update_vehicle_status', id: v.id, status: val },
                              `Vehicle ${v.registrationNumber} status updated.`
                            )
                          }
                          options={[
                            { value: 'available', label: 'Available' },
                            { value: 'assigned', label: 'Assigned' },
                            { value: 'in_transit', label: 'In Transit' },
                            { value: 'maintenance', label: 'Maintenance' },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAdminPost({ action: 'add_vehicle', ...newVehicle }, `Vehicle ${newVehicle.registrationNumber} added.`);
              }}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 h-fit"
            >
              <h3 className="text-[16px] font-semibold text-[#0F1F3D] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#01A039]" /> Register Fleet Vehicle
              </h3>
              <input
                type="text"
                required
                value={newVehicle.registrationNumber}
                onChange={(e) => setNewVehicle((p) => ({ ...p, registrationNumber: e.target.value.toUpperCase() }))}
                placeholder="Registration (e.g. DL01AB4590)"
                className="w-full px-3 py-2 text-[14px] tabular-nums border border-slate-300 rounded-lg"
              />
              <CustomSelect
                size="sm"
                ariaLabel="New Fleet Vehicle Category"
                value={newVehicle.category}
                onChange={(val) => {
                  const spec = VEHICLE_CATEGORIES.find((c) => c.category === val);
                  setNewVehicle((p) => ({
                    ...p,
                    category: val,
                    capacityKg: spec?.capacityKg ?? p.capacityKg,
                    volumeCft: spec?.volumeCft ?? p.volumeCft,
                    baseRateInr: spec?.baseFareInr ?? p.baseRateInr,
                    perKmRateInr: spec?.perKmInr ?? p.perKmRateInr,
                  }));
                }}
                options={VEHICLE_CATEGORIES.map((c) => ({ value: c.category, label: c.category }))}
              />
              <input
                type="text"
                required
                value={newVehicle.currentCity}
                onChange={(e) => setNewVehicle((p) => ({ ...p, currentCity: e.target.value }))}
                placeholder="Home Hub City"
                className="w-full px-3 py-2 text-[14px] border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
              <button
                type="submit"
                disabled={actionBusy}
                className="w-full py-2.5 min-h-[42px] text-[14px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#01A039] disabled:opacity-50 rounded-xl active:scale-[0.98] transition-all duration-150"
              >
                Add Fleet Unit
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: SERVICE AREAS */}
        {tab === 'service_areas' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 overflow-x-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Pan-India Serviceable PIN Codes ({filteredAreas.length})</h2>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter PIN, city, state..."
                  className="px-3 py-1.5 text-[13px] border border-slate-300 rounded-lg"
                />
              </div>
              <table className="w-full text-[13px] text-left">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">PIN</th>
                    <th className="py-2 pr-3 font-semibold">City / State</th>
                    <th className="py-2 pr-3 font-semibold">Hub</th>
                    <th className="py-2 pr-3 font-semibold">Pickup</th>
                    <th className="py-2 pr-3 font-semibold">Delivery</th>
                    <th className="py-2 pr-3 font-semibold">Express</th>
                    <th className="py-2 pr-3 font-semibold">COD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAreas.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2 pr-3 font-semibold tabular-nums text-[#0F1F3D]">{a.pincode}</td>
                      <td className="py-2 pr-3">{a.city}, {a.state}</td>
                      <td className="py-2 pr-3 text-slate-500">{a.hubName}</td>
                      {(
                        [
                          ['pickupAvailable', a.pickupAvailable],
                          ['deliveryAvailable', a.deliveryAvailable],
                          ['expressEligible', a.expressEligible],
                          ['codEligible', a.codEligible],
                        ] as const
                      ).map(([field, val]) => (
                        <td key={field} className="py-2 pr-3">
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() =>
                              runAdminPatch(
                                {
                                  action: 'toggle_service_area',
                                  id: a.id,
                                  pickupAvailable: field === 'pickupAvailable' ? !val : a.pickupAvailable,
                                  deliveryAvailable: field === 'deliveryAvailable' ? !val : a.deliveryAvailable,
                                  expressEligible: field === 'expressEligible' ? !val : a.expressEligible,
                                  codEligible: field === 'codEligible' ? !val : a.codEligible,
                                },
                                `Updated ${a.pincode} serviceability.`
                              )
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              val ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {val ? 'YES' : 'NO'}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAdminPost({ action: 'add_service_area', ...newPin }, `PIN code ${newPin.pincode} saved.`);
              }}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 h-fit"
            >
              <h3 className="text-[16px] font-semibold text-[#0F1F3D] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#01A039]" /> Add / Update PIN Code
              </h3>
              <input
                type="text"
                required
                maxLength={6}
                value={newPin.pincode}
                onChange={(e) => setNewPin((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))}
                placeholder="6-Digit PIN Code"
                className="w-full px-3 py-2 text-[14px] tabular-nums border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={newPin.city}
                onChange={(e) => setNewPin((p) => ({ ...p, city: e.target.value }))}
                placeholder="City"
                className="w-full px-3 py-2 text-[14px] border border-slate-300 rounded-lg"
              />
              <CustomSelect
                size="sm"
                ariaLabel="Service Area State or UT"
                value={newPin.state}
                onChange={(val) => setNewPin((p) => ({ ...p, state: val }))}
                options={INDIAN_STATES_AND_UTS.map((st) => ({ value: st, label: st }))}
              />
              <CustomSelect
                size="sm"
                ariaLabel="Service Area Zone"
                value={newPin.zone}
                onChange={(val) => setNewPin((p) => ({ ...p, zone: val }))}
                options={['North', 'West', 'South', 'East', 'Central', 'North-East'].map((z) => ({
                  value: z,
                  label: z,
                }))}
              />
              <input
                type="text"
                value={newPin.hubName}
                onChange={(e) => setNewPin((p) => ({ ...p, hubName: e.target.value }))}
                placeholder="Hub Name (e.g. Okhla Central Hub)"
                className="w-full px-3 py-2 text-[14px] border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
              />
              <button
                type="submit"
                disabled={actionBusy}
                className="w-full py-2.5 min-h-[42px] text-[14px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#01A039] disabled:opacity-50 rounded-xl active:scale-[0.98] transition-all duration-150"
              >
                Save Service Area
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: PRICING RULES */}
        {tab === 'pricing' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 overflow-x-auto">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Published Rate Card &amp; Dynamic Pricing Rules</h2>
            <table className="w-full text-[13px] text-left">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Vehicle Category</th>
                  <th className="py-2 pr-3">Base Fare (₹)</th>
                  <th className="py-2 pr-3">Per Km (₹)</th>
                  <th className="py-2 pr-3">Per Kg (₹)</th>
                  <th className="py-2 pr-3">Express ×</th>
                  <th className="py-2 pr-3">GST %</th>
                  <th className="py-2 pr-3">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pricingRules.map((rule) => {
                  const draft = pricingDrafts[rule.id] || rule;
                  return (
                    <tr key={rule.id}>
                      <td className="py-2 pr-3 font-semibold text-[#0F1F3D]">{rule.vehicleCategory}</td>
                      {(
                        ['baseFareInr', 'perKmInr', 'perKgInr', 'expressMultiplier', 'gstPercent'] as const
                      ).map((field) => (
                        <td key={field} className="py-2 pr-3">
                          <input
                            type="number"
                            step="0.05"
                            value={draft[field]}
                            onChange={(e) =>
                              setPricingDrafts((prev) => ({
                                ...prev,
                                [rule.id]: { ...draft, [field]: Number(e.target.value) },
                              }))
                            }
                            className="w-20 px-2 py-1 text-[13px] border border-slate-300 rounded tabular-nums"
                          />
                        </td>
                      ))}
                      <td className="py-2 pr-3">
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() =>
                            runAdminPatch(
                              { action: 'update_pricing', ...draft },
                              `Saved pricing tariff for ${rule.vehicleCategory}.`
                            )
                          }
                          className="px-3 py-1 text-[12px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#01A039] rounded transition-colors"
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 6: PAYMENTS & REFUNDS */}
        {tab === 'payments' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 overflow-x-auto">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Payments, GST Invoices &amp; Refunds</h2>
            {payments.length === 0 ? (
              <p className="text-[15px] text-slate-500 py-8 text-center">No payment transactions recorded yet.</p>
            ) : (
              <table className="w-full text-[13px] text-left">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Invoice</th>
                    <th className="py-2 pr-3 font-semibold">Tracking ID</th>
                    <th className="py-2 pr-3 font-semibold">Amount</th>
                    <th className="py-2 pr-3 font-semibold">Method / Gateway</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 pr-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums text-[#0F1F3D]">{p.invoiceNumber}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{p.trackingId}</td>
                      <td className="py-2.5 pr-3 tabular-nums font-medium">₹{p.amountInr.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 pr-3">{p.method} · {p.gateway}</td>
                      <td className="py-2.5 pr-3 uppercase text-[12px] font-medium">{p.status}</td>
                      <td className="py-2.5 pr-3">
                        {p.status === 'verified' ? (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() =>
                              runAdminPatch(
                                { action: 'refund_payment', paymentId: p.id, reason: 'Refund processed via Admin Console' },
                                `Refund processed for invoice ${p.invoiceNumber}.`
                              )
                            }
                            className="px-2.5 py-1 text-[12px] font-semibold text-red-700 border border-red-200 bg-red-50 rounded hover:bg-red-100"
                          >
                            Issue Refund
                          </button>
                        ) : (
                          <span className="text-slate-400">{p.refundReason || '—'}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 7: TICKETS & PARTNER APPLICATIONS */}
        {tab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Support Tickets &amp; Complaints ({tickets.length})</h2>
              {tickets.length === 0 ? (
                <p className="text-[15px] text-slate-500 py-6 text-center">No customer tickets submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-semibold tabular-nums text-[#0F1F3D]">{t.ticketNumber} · {t.category}</span>
                        <span className="uppercase font-semibold text-[#017A2B]">{t.status}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#0F1F3D]">{t.subject}</h3>
                      <p className="text-[14px] text-slate-600 leading-[1.6]">{t.message}</p>
                      <p className="text-[12px] text-slate-500">
                        From: {t.name} ({t.phone} · {t.email}) {t.trackingId ? `· Ref: ${t.trackingId}` : ''}
                      </p>
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={ticketReplyMap[t.id] ?? t.adminReply ?? ''}
                          onChange={(e) => setTicketReplyMap((prev) => ({ ...prev, [t.id]: e.target.value }))}
                          placeholder="Write resolution reply..."
                          className="flex-1 px-2.5 py-1.5 text-[13px] border border-slate-300 rounded-lg"
                        />
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() =>
                            runAdminPatch(
                              {
                                action: 'reply_ticket',
                                ticketId: t.id,
                                status: 'resolved',
                                adminReply: ticketReplyMap[t.id] || 'Resolved by LuxLogix Operations Desk.',
                              },
                              `Ticket ${t.ticketNumber} marked resolved.`
                            )
                          }
                          className="px-3 py-1.5 text-[13px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#01A039] rounded-lg transition-colors"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Business Partner Applications ({partners.length})</h2>
              {partners.length === 0 ? (
                <p className="text-[15px] text-slate-500 py-6 text-center">No partnership inquiries yet.</p>
              ) : (
                <div className="space-y-3">
                  {partners.map((p) => (
                    <div key={p.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-[15px] text-[#0F1F3D]">{p.companyName}</span>
                        <span className="uppercase font-semibold text-[#017A2B]">{p.status}</span>
                      </div>
                      <p className="text-[13px] text-slate-600">
                        {p.contactName} · {p.city}, {p.state} · {p.partnershipType.replace(/_/g, ' ')} · {p.monthlyVolume}
                      </p>
                      <p className="text-[12px] text-slate-500 tabular-nums">{p.phone} · {p.email}</p>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() =>
                            runAdminPatch(
                              { action: 'update_partner_status', id: p.id, status: 'approved' },
                              `Partner inquiry for ${p.companyName} approved.`
                            )
                          }
                          className="px-3 py-1 text-[12px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() =>
                            runAdminPatch(
                              { action: 'update_partner_status', id: p.id, status: 'reviewing' },
                              `Marked ${p.companyName} under review.`
                            )
                          }
                          className="px-3 py-1 text-[12px] font-semibold text-slate-700 border border-slate-300 rounded"
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 8: CUSTOMERS & AUDIT LOGS */}
        {tab === 'customers_logs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 overflow-x-auto">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Registered Users ({customers.length})</h2>
              <table className="w-full text-[13px] text-left">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Name</th>
                    <th className="py-2 pr-3 font-semibold">Email</th>
                    <th className="py-2 pr-3 font-semibold">Role</th>
                    <th className="py-2 pr-3 font-semibold">Company</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 pr-3 font-medium text-[#0F1F3D]">{c.name}</td>
                      <td className="py-2 pr-3">{c.email}</td>
                      <td className="py-2 pr-3 uppercase text-[12px] font-medium">{c.role}</td>
                      <td className="py-2 pr-3 text-slate-500">{c.companyName || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 overflow-x-auto">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">System Audit Trail ({auditLogs.length})</h2>
              <table className="w-full text-[13px] text-left">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Action</th>
                    <th className="py-2 pr-3 font-semibold">Target</th>
                    <th className="py-2 pr-3 font-semibold">Actor</th>
                    <th className="py-2 pr-3 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 pr-3 font-semibold text-[#0F1F3D]">{log.action}</td>
                      <td className="py-2 pr-3 tabular-nums">{log.targetType}:{log.targetId}</td>
                      <td className="py-2 pr-3">{log.actorRole}</td>
                      <td className="py-2 pr-3 text-slate-500 tabular-nums">{new Date(log.createdAt).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
