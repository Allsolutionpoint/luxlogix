'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  PackageCheck,
  PackageSearch,
  RefreshCw,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { LiveRouteMap } from '@/src/components/LiveRouteMap.tsx';

interface TrackingResponse {
  shipment: {
    trackingId: string;
    serviceSlug: string;
    shipmentType: string;
    vehicleCategory: string;
    deliverySpeed: string;
    status: string;
    paymentStatus: string;
    pickupCity: string;
    pickupState: string;
    pickupPincode: string;
    pickupLat: number | null;
    pickupLng: number | null;
    deliveryCity: string;
    deliveryState: string;
    deliveryPincode: string;
    deliveryLat: number | null;
    deliveryLng: number | null;
    weightKg: number;
    distanceKm: number;
    pickupDate: string;
    estimatedDeliveryDate: string;
    totalAmountInr: number;
    podDocumentName: string | null;
  };
  driver: {
    fullName: string;
    vehicleType: string;
    vehicleRegNumber: string;
    gpsActive: boolean;
    currentLat: number | null;
    currentLng: number | null;
    lastLocationAt: string | null;
  } | null;
  vehicle: {
    registrationNumber: string;
    category: string;
    capacityKg: number;
    currentCity: string;
  } | null;
  events: Array<{
    id: number;
    status: string;
    locationLabel: string;
    remarks: string;
    createdAt: string;
  }>;
}

const CUSTOMER_TIMELINE_STAGES = [
  {
    key: 'confirmed',
    label: 'Booking Confirmed',
    desc: 'Shipment registered & pickup scheduled',
    matches: ['order_booked', 'pickup_scheduled'],
  },
  {
    key: 'driver_assigned',
    label: 'Driver Assigned',
    desc: 'Verified driver & vehicle allocated',
    matches: ['driver_assigned'],
  },
  {
    key: 'picked_up',
    label: 'Pickup Completed',
    desc: 'Cargo picked up from origin',
    matches: ['shipment_picked_up'],
  },
  {
    key: 'in_transit',
    label: 'In Transit',
    desc: 'Moving on India highway corridor',
    matches: ['in_transit', 'reached_sorting_hub'],
  },
  {
    key: 'out_for_delivery',
    label: 'Out for Delivery',
    desc: 'Final-mile vehicle heading to drop',
    matches: ['out_for_delivery'],
  },
  {
    key: 'delivered',
    label: 'Successfully Delivered',
    desc: 'Handed over with Proof of Delivery',
    matches: ['delivered'],
  },
] as const;

function resolveCustomerStageIndex(status: string): number {
  const idx = CUSTOMER_TIMELINE_STAGES.findIndex((stage) =>
    (stage.matches as readonly string[]).includes(status)
  );
  return idx;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const [trackingInput, setTrackingInput] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<TrackingResponse | null>(null);

  const fetchTracking = useCallback(async (id: string) => {
    const clean = id.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/shipments/${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (!res.ok) {
        setData(null);
        setError(json.error || 'Tracking ID not found. Please verify your ID and try again.');
      } else {
        setData(json);
      }
    } catch {
      setError('Unable to reach live tracking server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      void Promise.resolve().then(() => fetchTracking(initialId));
    }
  }, [initialId, fetchTracking]);

  // Poll backend every 15s while viewing an active order
  useEffect(() => {
    if (!data?.shipment?.trackingId) return;
    if (data.shipment.status === 'delivered' || data.shipment.status === 'cancelled') return;
    const timer = setInterval(() => {
      void fetchTracking(data.shipment.trackingId);
    }, 15000);
    return () => clearInterval(timer);
  }, [data?.shipment?.trackingId, data?.shipment?.status, fetchTracking]);

  const currentStageIndex = data ? resolveCustomerStageIndex(data.shipment.status) : -1;

  const hasLiveDriverGps = Boolean(
    data?.driver?.gpsActive &&
      typeof data.driver.currentLat === 'number' &&
      typeof data.driver.currentLng === 'number'
  );

  return (
    <div className="bg-slate-50 min-h-screen py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Search Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">Real-Time Order Tracking</p>
          <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D] mt-1.5">Track Your Order</h1>
          <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 mt-1.5 leading-[1.65]">
            Enter your LuxLogix Tracking ID (e.g. <span className="font-semibold text-[#0F1F3D] tabular-nums">LLX-2026-...</span>) to view milestone status, estimated delivery date, and verified driver GPS when active.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchTracking(trackingInput);
            }}
            className="mt-5 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              required
              value={trackingInput}
              onChange={(e) => setTrackingInput(e.target.value.toUpperCase())}
              placeholder="Enter Tracking ID (e.g. LLX-2026-A1B2C3)"
              className="flex-1 px-4 py-3 min-h-[46px] text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageSearch className="w-4 h-4" />}
              Track Shipment
            </button>
          </form>

          {error && (
            <div className="mt-4 flex items-start gap-2 text-[14px] text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Skeleton Loader on initial fetch */}
        {loading && !data && (
          <div className="space-y-6 animate-pulse">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 h-32" />
            <div className="bg-white border border-slate-200 rounded-2xl p-6 h-48" />
          </div>
        )}

        {data && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="space-y-6"
          >
            {/* Shipment Details Overview */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 shadow-sm">
              <div>
                <p className="text-[12px] font-medium text-slate-500">Tracking ID</p>
                <p className="text-[16px] font-semibold tabular-nums text-[#0F1F3D] mt-1">
                  {data.shipment.trackingId}
                </p>
                <p className="text-[12px] font-medium text-slate-500 mt-0.5">{data.shipment.shipmentType}</p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-slate-500">Current Status</p>
                <p
                  className={`text-[16px] font-semibold mt-1 capitalize ${
                    data.shipment.status === 'cancelled' ? 'text-red-600' : 'text-[#017A2B]'
                  }`}
                >
                  {data.shipment.status.replace(/_/g, ' ')}
                </p>
                <p className="text-[12px] font-medium text-slate-500 mt-0.5">
                  Payment: <span className="capitalize">{data.shipment.paymentStatus.replace(/_/g, ' ')}</span>
                </p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-slate-500">Origin → Destination</p>
                <p className="text-[15px] font-semibold text-[#0F1F3D] mt-1">
                  {data.shipment.pickupCity} → {data.shipment.deliveryCity}
                </p>
                <p className="text-[12px] font-medium tabular-nums text-slate-500 mt-0.5">
                  {data.shipment.pickupPincode} → {data.shipment.deliveryPincode} ({data.shipment.distanceKm} km)
                </p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-slate-500">Estimated Delivery Date</p>
                <p className="text-[16px] font-semibold tabular-nums text-[#0F1F3D] mt-1">
                  {data.shipment.estimatedDeliveryDate}
                </p>
                <p className="text-[12px] font-medium text-slate-500 mt-0.5">
                  Pickup Date: <span className="tabular-nums">{data.shipment.pickupDate}</span>
                </p>
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Vehicle &amp; Cargo</p>
                  <p className="text-[15px] font-semibold text-[#0F1F3D] mt-1">
                    {data.shipment.vehicleCategory} · {data.shipment.weightKg} kg
                  </p>
                  <p className="text-[12px] font-medium tabular-nums text-slate-500 mt-0.5">
                    {data.driver
                      ? `${data.driver.fullName} · ${data.vehicle?.registrationNumber || data.driver.vehicleRegNumber}`
                      : 'Driver dispatch pending'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void fetchTracking(data.shipment.trackingId)}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#017A2B] mt-2 hover:underline self-start"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
                </button>
              </div>
            </div>

            {/* 6-Stage Customer Visual Timeline */}
            {data.shipment.status === 'cancelled' ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-red-600 shrink-0" />
                <div>
                  <h2 className="text-[18px] sm:text-[20px] font-semibold text-red-900">Shipment Cancelled</h2>
                  <p className="text-[14px] font-normal text-red-800 mt-1">
                    This booking was cancelled. Need to book a fresh dispatch?{' '}
                    <Link href="/book" className="underline font-semibold">
                      Create a new booking
                    </Link>
                    .
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Shipment Tracking Timeline</h2>
                  <span className="text-[12px] font-medium tabular-nums text-slate-500">
                    Stage {Math.max(1, currentStageIndex + 1)} of {CUSTOMER_TIMELINE_STAGES.length}
                  </span>
                </div>

                {/* Progress Track */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#01A039] transition-all duration-300"
                    style={{
                      width: `${((Math.max(0, currentStageIndex) + 1) / CUSTOMER_TIMELINE_STAGES.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  {CUSTOMER_TIMELINE_STAGES.map((stage, idx) => {
                    const completed = idx <= currentStageIndex;
                    const current = idx === currentStageIndex;
                    return (
                      <div
                        key={stage.key}
                        className={`p-3.5 rounded-xl border transition-colors ${
                          current
                            ? 'border-[#01A039] bg-[#F1FAF4]/70 shadow-sm'
                            : completed
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`text-[12px] font-semibold tabular-nums ${
                              current
                                ? 'text-[#017A2B]'
                                : completed
                                ? 'text-emerald-700'
                                : 'text-slate-400'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {completed ? (
                            <CheckCircle2
                              className={`w-4 h-4 ${current ? 'text-[#01A039]' : 'text-emerald-600'}`}
                            />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-slate-300" />
                          )}
                        </div>
                        <p
                          className={`text-[14px] font-semibold leading-snug ${
                            completed ? 'text-[#0F1F3D]' : 'text-slate-400'
                          }`}
                        >
                          {stage.label}
                        </p>
                        <p className="text-[12px] font-normal text-slate-500 mt-1 leading-snug">{stage.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Strict Live GPS Map Gate + Verified Scan History */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                {hasLiveDriverGps ? (
                  <>
                    <LiveRouteMap
                      pickupCity={data.shipment.pickupCity}
                      deliveryCity={data.shipment.deliveryCity}
                      pickupCoords={
                        data.shipment.pickupLat && data.shipment.pickupLng
                          ? { lat: data.shipment.pickupLat, lng: data.shipment.pickupLng }
                          : null
                      }
                      deliveryCoords={
                        data.shipment.deliveryLat && data.shipment.deliveryLng
                          ? { lat: data.shipment.deliveryLat, lng: data.shipment.deliveryLng }
                          : null
                      }
                      driverGps={{
                        gpsActive: Boolean(data.driver?.gpsActive),
                        lat: data.driver?.currentLat ?? null,
                        lng: data.driver?.currentLng ?? null,
                        label: `${data.driver?.fullName} · ${data.driver?.vehicleRegNumber}`,
                      }}
                    />
                    {data.driver?.lastLocationAt && (
                      <p className="text-[12px] font-medium text-slate-600 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-emerald-600" />
                        Last verified driver GPS ping:{' '}
                        <span className="tabular-nums">
                          {new Date(data.driver.lastLocationAt).toLocaleString('en-IN')}
                        </span>
                      </p>
                    )}
                  </>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#F1FAF4] border border-[#CBEAD6] text-[#0F1F3D] flex items-center justify-center shrink-0">
                        <Navigation className="w-5 h-5 text-[#01A039]" />
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Live Map Telemetry Status</p>
                        <h3 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] mt-0.5 leading-[1.3]">
                          Live GPS Map Unavailable Until Driver Shares Location
                        </h3>
                        <p className="text-[15px] font-normal text-slate-600 mt-1.5 leading-[1.6]">
                          To avoid showing simulated locations, the live route map appears automatically only when the assigned driver enables real-time GPS coordinates during pickup or active transit.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-[13px]">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-[12px] font-medium text-slate-500">Origin Hub</p>
                        <p className="font-semibold text-[#0F1F3D] mt-0.5">
                          {data.shipment.pickupCity}, {data.shipment.pickupState} ({data.shipment.pickupPincode})
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-[12px] font-medium text-slate-500">Destination Hub</p>
                        <p className="font-semibold text-[#0F1F3D] mt-0.5">
                          {data.shipment.deliveryCity}, {data.shipment.deliveryState} ({data.shipment.deliveryPincode})
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Scan History + POD */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">Shipment Scan &amp; Event History</h2>
                <div className="divide-y divide-slate-100">
                  {data.events.map((ev) => (
                    <div key={ev.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[14px]">
                        <span className="font-semibold text-[#0F1F3D] capitalize">
                          {ev.status.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[12px] font-medium text-slate-500 tabular-nums">
                          {new Date(ev.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[13px] font-medium text-[#017A2B] inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> {ev.locationLabel}
                      </p>
                      <p className="text-[14px] font-normal text-slate-600 leading-[1.6]">{ev.remarks}</p>
                    </div>
                  ))}
                </div>
                {data.shipment.podDocumentName && (
                  <div className="pt-3.5 border-t border-slate-100 text-[13px] text-emerald-700 flex items-center gap-2 font-medium">
                    <PackageCheck className="w-4 h-4 shrink-0" />
                    <span>
                      Proof of Delivery: <span className="font-semibold">{data.shipment.podDocumentName}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-16 text-[15px] font-normal text-slate-500">
          Loading tracking console...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
