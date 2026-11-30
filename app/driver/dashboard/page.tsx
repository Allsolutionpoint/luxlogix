'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Loader2,
  LogOut,
  MapPin,
  Navigation,
  Phone,
  ShieldAlert,
  Truck,
  Upload,
} from 'lucide-react';
import { useAuth, type DriverProfile } from '@/src/components/AuthProvider.tsx';

interface DriverOrder {
  id: number;
  trackingId: string;
  pickupCity: string;
  pickupAddress: string;
  deliveryCity: string;
  deliveryAddress: string;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  weightKg: number;
  vehicleCategory: string;
  totalAmountInr: number;
  status: string;
  driverAcceptStatus: string;
  podDocumentName: string | null;
}

export default function DriverDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, authFetch, signOut } = useAuth();
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [orders, setOrders] = useState<DriverOrder[]>([]);
  const [stats, setStats] = useState({ completedCount: 0, pendingCount: 0, totalEarningsInr: 0 });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [podFiles, setPodFiles] = useState<Record<number, string>>({});
  const [gpsStatusText, setGpsStatusText] = useState('');

  const loadDriver = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/driver');
      if (res.ok) {
        const data = await res.json();
        setDriver(data.driver);
        setOrders(data.orders || []);
        if (data.stats) setStats(data.stats);
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/driver/login');
      return;
    }
    if (user) {
      void Promise.resolve().then(() => loadDriver());
    }
  }, [authLoading, user, router, loadDriver]);

  const hasActiveAcceptedDelivery = orders.some(
    (o) =>
      o.driverAcceptStatus === 'accepted' &&
      ['driver_assigned', 'shipment_picked_up', 'in_transit', 'reached_sorting_hub', 'out_for_delivery'].includes(
        o.status
      )
  );

  async function toggleAvailability() {
    if (!driver) return;
    const next = driver.availabilityStatus === 'available' ? 'offline' : 'available';
    const res = await authFetch('/api/driver', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'availability', status: next }),
    });
    const data = await res.json();
    if (res.ok) {
      setDriver(data.driver);
    } else {
      setMsg(data.error || 'Could not update availability.');
    }
  }

  async function toggleGpsConsent() {
    if (!driver) return;
    const res = await authFetch('/api/driver', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'gps_consent', consent: !driver.gpsConsent }),
    });
    const data = await res.json();
    if (res.ok) {
      setDriver(data.driver);
      setGpsStatusText(data.driver.gpsConsent ? 'GPS sharing consent enabled.' : 'GPS sharing paused & coordinates cleared.');
    }
  }

  async function sendLiveGpsPing() {
    if (!driver?.gpsConsent || !hasActiveAcceptedDelivery) return;
    if (!navigator.geolocation) {
      setGpsStatusText('Browser geolocation not available on this device.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const res = await authFetch('/api/driver', {
          method: 'PATCH',
          body: JSON.stringify({
            action: 'gps_ping',
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setDriver(data.driver);
          setGpsStatusText(`Live GPS synced: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        } else {
          setGpsStatusText(data.error || 'GPS sync rejected.');
        }
      },
      () => {
        setGpsStatusText('Location permission denied in browser.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleJobDecision(shipmentId: number, decision: 'accept' | 'reject') {
    const res = await authFetch('/api/driver', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'job_action', shipmentId, decision }),
    });
    if (res.ok) {
      setMsg(`Order ${decision === 'accept' ? 'accepted' : 'declined'}.`);
      loadDriver();
    }
  }

  async function advanceOrderStatus(order: DriverOrder, nextStatus: string) {
    const res = await authFetch('/api/driver', {
      method: 'PATCH',
      body: JSON.stringify({
        action: 'update_status',
        shipmentId: order.id,
        status: nextStatus,
        podDocumentName: podFiles[order.id],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Order ${order.trackingId} updated to ${nextStatus.replace(/_/g, ' ')}.`);
      loadDriver();
    } else {
      setMsg(data.error || 'Status update failed.');
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-[15px] text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading Driver Operations Panel...
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="max-w-xl mx-auto my-16 bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
        <Truck className="w-10 h-10 text-[#0F1F3D] mx-auto" />
        <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Complete Your Driver Registration</h1>
        <p className="text-[15px] leading-[1.6] text-slate-600">
          Your account does not have an active LuxLogix driver profile yet. Submit your licence and vehicle RC to join our fleet.
        </p>
        <Link
          href="/become-driver"
          className="inline-flex items-center justify-center px-5 py-2.5 text-[14px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-lg"
        >
          Register as Driver
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Driver Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="text-[#017A2B] font-semibold">Driver Panel</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">{driver.vehicleType} ({driver.vehicleRegNumber})</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize text-slate-600">Verification: {driver.verificationStatus}</span>
            </div>
            <h1 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.12] text-[#0F1F3D] mt-1">{driver.fullName}</h1>
            <p className="text-[13px] text-slate-600 mt-1">{driver.city}, {driver.state} · Licence {driver.licenceNumber}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={driver.verificationStatus !== 'approved'}
              onClick={toggleAvailability}
              className={`px-4 py-2 text-[13px] font-semibold rounded-lg border transition-colors ${
                driver.availabilityStatus === 'available' || driver.availabilityStatus === 'on_delivery'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700'
              } disabled:opacity-50`}
            >
              Status: {driver.availabilityStatus.replace(/_/g, ' ').toUpperCase()}
            </button>

            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.push('/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {driver.verificationStatus !== 'approved' && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 flex items-start gap-3 text-[14px]">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-semibold">Verification Status: {driver.verificationStatus.toUpperCase()}</p>
              <p className="text-[13px] mt-0.5 text-amber-800 leading-[1.55]">
                An administrator must verify your Driving Licence and Vehicle Registration before jobs can be dispatched to you.
              </p>
            </div>
          </div>
        )}

        {msg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] px-4 py-3 rounded-xl flex items-center justify-between">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg('')} className="underline font-semibold">Dismiss</button>
          </div>
        )}

        {/* Driver Metrics & Consent-Gated GPS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-[12px] font-medium text-slate-600">Total Earnings</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-[#0F1F3D] mt-1.5">
              ₹{stats.totalEarningsInr.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-[12px] font-medium text-slate-600">Pending / Active Deliveries</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-[#0F1F3D] mt-1.5">{stats.pendingCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-[12px] font-medium text-slate-600">Completed Deliveries</p>
            <p className="font-heading text-[24px] sm:text-[30px] font-bold tabular-nums text-emerald-600 mt-1.5">{stats.completedCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#0F1F3D]">Active Delivery GPS</span>
              <button
                type="button"
                onClick={toggleGpsConsent}
                className={`text-[12px] font-semibold px-2.5 py-1 rounded-md ${
                  driver.gpsConsent ? 'bg-emerald-600 text-white' : 'bg-slate-100 border border-slate-200 text-slate-700'
                }`}
              >
                {driver.gpsConsent ? 'Consent ON' : 'Consent OFF'}
              </button>
            </div>
            <button
              type="button"
              disabled={!driver.gpsConsent || !hasActiveAcceptedDelivery}
              onClick={sendLiveGpsPing}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 min-h-[38px] text-[13px] font-semibold bg-[#0F1F3D] hover:bg-[#192F57] text-white rounded-lg disabled:opacity-40 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" /> Share Current GPS Location
            </button>
            {gpsStatusText && <p className="text-[12px] text-slate-600 leading-[1.5]">{gpsStatusText}</p>}
            {!hasActiveAcceptedDelivery && (
              <p className="text-[12px] text-slate-500 leading-[1.5]">GPS sharing activates only during an accepted active delivery.</p>
            )}
          </div>
        </div>

        {/* Assigned Orders */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Assigned Shipments</h2>

          {orders.length === 0 ? (
            <p className="text-[15px] text-slate-600 py-8 text-center">
              No shipments assigned yet. Ensure your status is Available after verification approval.
            </p>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[15px] font-semibold tabular-nums text-[#0F1F3D]">{o.trackingId}</p>
                      <p className="text-[13px] text-slate-500 mt-0.5">
                        Status: <span className="font-semibold text-[#017A2B] capitalize">{o.status.replace(/_/g, ' ')}</span> · Weight {o.weightKg} kg
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o.pickupAddress + ' ' + o.pickupCity)}&destination=${encodeURIComponent(o.deliveryAddress + ' ' + o.deliveryCity)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold text-[#0F1F3D] border border-slate-300 rounded-lg hover:bg-slate-50"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#01A039]" /> Navigate Route
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] bg-slate-50 p-4 rounded-lg">
                    <div className="space-y-1">
                      <p className="font-semibold text-[#0F1F3D]">Pickup: {o.pickupCity}</p>
                      <p className="text-slate-600 leading-[1.5]">{o.pickupAddress}</p>
                      <a href={`tel:${o.senderPhone}`} className="inline-flex items-center gap-1 text-[#017A2B] font-semibold hover:underline">
                        <Phone className="w-3 h-3" /> {o.senderName} ({o.senderPhone})
                      </a>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-[#0F1F3D]">Delivery: {o.deliveryCity}</p>
                      <p className="text-slate-600 leading-[1.5]">{o.deliveryAddress}</p>
                      <a href={`tel:${o.receiverPhone}`} className="inline-flex items-center gap-1 text-[#017A2B] font-semibold hover:underline">
                        <Phone className="w-3 h-3" /> {o.receiverName} ({o.receiverPhone})
                      </a>
                    </div>
                  </div>

                  {o.driverAcceptStatus === 'pending' && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleJobDecision(o.id, 'accept')}
                        className="px-4 py-2 text-[13px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                      >
                        Accept Delivery Job
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJobDecision(o.id, 'reject')}
                        className="px-4 py-2 text-[13px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg"
                      >
                        Reject Job
                      </button>
                    </div>
                  )}

                  {o.driverAcceptStatus === 'accepted' && o.status !== 'delivered' && o.status !== 'cancelled' && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
                        <Upload className="w-3.5 h-3.5 text-[#01A039]" />
                        {podFiles[o.id] || 'Attach Delivery Proof (POD)'}
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          className="sr-only"
                          onChange={(e) =>
                            setPodFiles((prev) => ({
                              ...prev,
                              [o.id]: e.target.files?.[0]?.name || 'pod-signed.jpg',
                            }))
                          }
                        />
                      </label>

                      {[
                        { key: 'shipment_picked_up', label: 'Mark Picked Up' },
                        { key: 'in_transit', label: 'In Transit' },
                        { key: 'reached_sorting_hub', label: 'At Sorting Hub' },
                        { key: 'out_for_delivery', label: 'Out for Delivery' },
                        { key: 'delivered', label: 'Mark Delivered' },
                      ].map((st) => (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => advanceOrderStatus(o, st.key)}
                          className={`px-3 py-1.5 text-[13px] font-semibold rounded-lg transition-colors ${
                            st.key === 'delivered'
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-[#0F1F3D] text-white hover:bg-[#192F57]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {o.status === 'delivered' && (
                    <p className="text-[13px] font-semibold text-emerald-700 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Delivered · POD: {o.podDocumentName || 'Verified'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
