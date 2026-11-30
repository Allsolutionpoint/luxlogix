'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, Search, XCircle } from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '@/src/lib/constants.ts';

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
            <p className="text-xs font-mono font-bold text-[#017A2B]">ALL INDIA TRANSPORT NETWORK</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F1F3D]">
              Connecting 28 States &amp; 8 Union Territories
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Check live pickup, delivery, Express SLA, and Cash-on-Delivery eligibility across our pan-India sorting hubs and regional corridors.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#0F1F3D] text-white rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold">Verify 6-Digit PIN Code</h2>
            <form onSubmit={checkPin} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 110001, 400001, 560001"
                className="flex-1 px-3.5 py-2.5 text-sm font-mono text-[#0F1F3D] bg-white rounded-xl focus:outline-none"
              />
              <button
                type="submit"
                disabled={checking}
                className="px-4 py-2.5 min-h-[44px] text-sm font-semibold bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
              >
                {checking ? '...' : 'Check'}
              </button>
            </form>
            {pinResult && (
              <div className="text-xs bg-white/10 rounded-xl p-3.5">
                {pinResult.area ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Serviceable · {pinResult.area.city}, {pinResult.area.state} ({pinResult.area.pincode})
                    </p>
                    <p className="text-slate-200">
                      Hub: {pinResult.area.hubName} · Pickup: {pinResult.area.pickupAvailable ? 'Yes' : 'No'} · Delivery: {pinResult.area.deliveryAvailable ? 'Yes' : 'No'} · COD: {pinResult.area.codEligible ? 'Yes' : 'No'}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-200 flex items-start gap-1.5">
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
            <h2 className="text-2xl font-bold text-[#0F1F3D]">Active Sorting Hubs &amp; Serviceable PINs ({filteredAreas.length})</h2>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city, PIN, hub..."
                  className="pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
                />
              </div>
              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
              >
                {['All', 'North', 'West', 'South', 'East', 'Central', 'North-East'].map((z) => (
                  <option key={z} value={z}>{z} Zone</option>
                ))}
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4">PIN Code</th>
                  <th className="py-3 px-4">City &amp; State</th>
                  <th className="py-3 px-4">Zone</th>
                  <th className="py-3 px-4">Sorting Hub</th>
                  <th className="py-3 px-4">Pickup / Delivery</th>
                  <th className="py-3 px-4">Express</th>
                  <th className="py-3 px-4">COD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAreas.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-[#0F1F3D]">{a.pincode}</td>
                    <td className="py-3 px-4 font-medium">{a.city}, {a.state}</td>
                    <td className="py-3 px-4 text-slate-600">{a.zone}</td>
                    <td className="py-3 px-4 text-slate-600">{a.hubName}</td>
                    <td className="py-3 px-4 font-mono">
                      {a.pickupAvailable ? 'Pickup' : '—'} / {a.deliveryAvailable ? 'Delivery' : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono">{a.expressEligible ? 'Eligible' : 'Standard'}</td>
                    <td className="py-3 px-4 font-mono">{a.codEligible ? 'Available' : 'Prepaid'}</td>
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
              <h2 className="text-xl font-bold text-[#0F1F3D]">All 28 States &amp; 8 Union Territories Served</h2>
              <p className="text-xs text-slate-600 mt-1">
                Scheduled FTL/PTL trunk lanes plus custom charter availability across every state and union territory.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl whitespace-nowrap"
            >
              Book Shipment <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
            {INDIAN_STATES_AND_UTS.map((state) => (
              <div key={state} className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center gap-1.5 text-slate-700">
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
