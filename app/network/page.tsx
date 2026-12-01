'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, Search, XCircle } from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '@/src/lib/constants.ts';
import { CustomSelect } from '@/src/components/CustomSelect.tsx';

interface ServiceArea {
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

export default function NetworkPage() {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');

  const [pinInput, setPinInput] = useState('');
  const [pinResult, setPinResult] = useState<{ serviceable?: boolean; message?: string; area?: ServiceArea } | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    fetch('/api/serviceability?list=all')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.areas)) setAreas(d.areas);
      })
      .catch(() => {});
  }, []);

  async function checkPin(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pinInput.trim())) return;
    setChecking(true);
    try {
      const res = await fetch(`/api/serviceability?pincode=${encodeURIComponent(pinInput.trim())}`);
      const data = await res.json();
      setPinResult(data);
    } catch {
      setPinResult({ serviceable: false, message: 'Unable to check PIN code serviceability.' });
    } finally {
      setChecking(false);
    }
  }

  const filteredAreas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return areas.filter((a) => {
      if (zoneFilter !== 'All' && a.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        a.pincode.includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.state.toLowerCase().includes(q) ||
        a.hubName.toLowerCase().includes(q)
      );
    });
  }, [areas, query, zoneFilter]);

  return (
    <div className="bg-white text-[#0F1F3D] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Header + PIN Checker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">All India Transport Network</p>
            <h1 className="text-[30px] sm:text-[38px] lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1F3D]">
              Connecting 28 States &amp; 8 Union Territories
            </h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.65]">
              Check live pickup, delivery, Express SLA, and Cash-on-Delivery eligibility across our pan-India sorting hubs and regional corridors.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#0F1F3D] text-white rounded-2xl p-6 sm:p-7 space-y-4">
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em]">Verify 6-Digit PIN Code</h2>
            <form onSubmit={checkPin} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 110001, 400001, 560001"
                className="flex-1 px-3.5 py-2.5 text-[15px] font-normal tabular-nums text-[#0F1F3D] bg-white rounded-xl focus:outline-none"
              />
              <button
                type="submit"
                disabled={checking}
                className="px-4 py-2.5 min-h-[44px] text-[14px] sm:text-[15px] font-semibold bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 rounded-xl active:scale-[0.98] transition-all duration-150"
              >
                {checking ? '...' : 'Check'}
              </button>
            </form>
            {pinResult && (
              <div className="text-[13px] bg-white/10 rounded-xl p-3.5">
                {pinResult.area ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-[#4ADE80] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Serviceable · {pinResult.area.city}, {pinResult.area.state} ({pinResult.area.pincode})
                    </p>
                    <p className="text-slate-200 font-normal leading-[1.55]">
                      Hub: {pinResult.area.hubName} · Pickup: {pinResult.area.pickupAvailable ? 'Yes' : 'No'} · Delivery: {pinResult.area.deliveryAvailable ? 'Yes' : 'No'} · COD: {pinResult.area.codEligible ? 'Yes' : 'No'}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-200 font-normal flex items-start gap-1.5">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-slate-300" />
                    <span>{pinResult.message}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Configured Serviceable PIN Directory */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-[23px] sm:text-[28px] lg:text-[34px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">Active Sorting Hubs &amp; Serviceable PINs ({filteredAreas.length})</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city, PIN, hub..."
                  className="pl-9 pr-3 py-2 min-h-[40px] text-[14px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                />
              </div>
              <CustomSelect
                size="sm"
                ariaLabel="Filter by Zone"
                className="w-44"
                value={zoneFilter}
                onChange={setZoneFilter}
                options={['All', 'North', 'West', 'South', 'East', 'Central', 'North-East'].map((z) => ({
                  value: z,
                  label: `${z} Zone`,
                }))}
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-[14px] text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-[12px] text-slate-600">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">PIN Code</th>
                  <th className="py-3.5 px-4 font-semibold">City &amp; State</th>
                  <th className="py-3.5 px-4 font-semibold">Zone</th>
                  <th className="py-3.5 px-4 font-semibold">Sorting Hub</th>
                  <th className="py-3.5 px-4 font-semibold">Pickup / Delivery</th>
                  <th className="py-3.5 px-4 font-semibold">Express</th>
                  <th className="py-3.5 px-4 font-semibold">COD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAreas.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-semibold tabular-nums text-[#0F1F3D]">{a.pincode}</td>
                    <td className="py-3.5 px-4 font-medium">{a.city}, {a.state}</td>
                    <td className="py-3.5 px-4 text-slate-600">{a.zone}</td>
                    <td className="py-3.5 px-4 text-slate-600">{a.hubName}</td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {a.pickupAvailable ? 'Pickup' : '—'} / {a.deliveryAvailable ? 'Delivery' : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{a.expressEligible ? 'Eligible' : 'Standard'}</td>
                    <td className="py-3.5 px-4 text-slate-700">{a.codEligible ? 'Available' : 'Prepaid'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* All 28 States & 8 UTs Coverage Grid */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D]">All 28 States &amp; 8 Union Territories Served</h2>
              <p className="text-[15px] font-normal text-slate-600 mt-1 leading-[1.6]">
                Scheduled FTL/PTL trunk lanes plus custom charter availability across every state and union territory.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
            >
              Book Shipment <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 text-[13px] font-medium">
            {INDIAN_STATES_AND_UTS.map((state) => (
              <div key={state} className="bg-white border border-slate-200 rounded-lg px-3 py-2.5 flex items-center gap-1.5 text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-[#01A039] shrink-0" />
                <span className="truncate">{state}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
