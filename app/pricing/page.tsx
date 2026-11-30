'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, Loader2, ShieldCheck } from 'lucide-react';
import { VEHICLE_CATEGORIES } from '@/src/lib/constants.ts';
import type { QuoteBreakdown } from '@/src/lib/pricing.ts';

interface PricingRule {
  id: number;
  vehicleCategory: string;
  baseFareInr: number;
  perKmInr: number;
  perKgInr: number;
  expressMultiplier: number;
  gstPercent: number;
}

interface QuoteResult {
  quote: QuoteBreakdown;
  distanceSource: string;
  estimatedTransitDays: number;
}

export default function PricingPage() {
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [pickupCity, setPickupCity] = useState('New Delhi');
  const [deliveryCity, setDeliveryCity] = useState('Mumbai');
  const [vehicleCategory, setVehicleCategory] = useState('14 Feet Truck');
  const [weightKg, setWeightKg] = useState('500');
  const [lengthCm, setLengthCm] = useState('100');
  const [widthCm, setWidthCm] = useState('80');
  const [heightCm, setHeightCm] = useState('80');
  const [deliverySpeed, setDeliverySpeed] = useState<'standard' | 'express' | 'same_day'>('standard');
  const [insuranceSelected, setInsuranceSelected] = useState(false);
  const [codSelected, setCodSelected] = useState(false);

  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/quote')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.rules)) {
          setRules(d.rules);
        }
      })
      .catch(() => {});
  }, []);

  async function calculate(e: React.FormEvent) {
    e.preventDefault();
    setCalculating(true);
    setError('');
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickupCity,
          deliveryCity,
          vehicleCategory,
          weightKg: Number(weightKg),
          lengthCm: Number(lengthCm),
          widthCm: Number(widthCm),
          heightCm: Number(heightCm),
          deliverySpeed,
          insuranceSelected,
          codSelected,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not calculate quote.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Network error calculating freight estimate.');
    } finally {
      setCalculating(false);
    }
  }

  return (
    <div className="bg-white text-[#0F1F3D] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-14">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-mono font-bold text-[#017A2B]">TRANSPARENT INDIA RATE CARD</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0F1F3D]">
            Freight Cost Calculator &amp; Commercial Tariff Schedule
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            All LuxLogix estimates are computed live using Google Maps highway distance corridors, chargeable weight (higher of actual vs. volumetric), vehicle category base rates, and 18% GST.
          </p>
        </div>

        {/* Interactive Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={calculate} className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F1F3D] flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#01A039]" />
              Live Freight Estimator
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Origin City</label>
                <input
                  type="text"
                  required
                  value={pickupCity}
                  onChange={(e) => setPickupCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Destination City</label>
                <input
                  type="text"
                  required
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Category</label>
                <select
                  value={vehicleCategory}
                  onChange={(e) => setVehicleCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
                >
                  {VEHICLE_CATEGORIES.map((v) => (
                    <option key={v.category} value={v.category}>
                      {v.category} (up to {v.capacityKg.toLocaleString('en-IN')} kg)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Delivery Speed</label>
                <select
                  value={deliverySpeed}
                  onChange={(e) => setDeliverySpeed(e.target.value as 'standard' | 'express' | 'same_day')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
                >
                  <option value="standard">Standard Surface</option>
                  <option value="express">Express Priority</option>
                  <option value="same_day">Same-Day Priority (1.65x)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Weight (kg)</label>
                <input type="number" step="0.5" min="0.5" required value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Length (cm)</label>
                <input type="number" min="1" required value={lengthCm} onChange={(e) => setLengthCm(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Width (cm)</label>
                <input type="number" min="1" required value={widthCm} onChange={(e) => setWidthCm(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Height (cm)</label>
                <input type="number" min="1" required value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]" />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-slate-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={insuranceSelected} onChange={(e) => setInsuranceSelected(e.target.checked)} className="rounded accent-[#01A039]" />
                Add Transit Insurance (+1.5%, min ₹75)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={codSelected} onChange={(e) => setCodSelected(e.target.checked)} className="rounded accent-[#01A039]" />
                Cash on Delivery Handling (+₹75)
              </label>
            </div>

            {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>}

            <button
              type="submit"
              disabled={calculating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl transition-colors"
            >
              {calculating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
              Calculate Transparent Quote
            </button>
          </form>

          {/* Breakdown Output */}
          <div className="lg:col-span-5 border border-slate-200 rounded-2xl p-6 bg-white space-y-4 shadow-sm">
            <h3 className="text-base font-bold text-[#0F1F3D]">Quote Breakdown</h3>
            {!result ? (
              <p className="text-sm text-slate-500">
                Enter your route, weight, and dimensions on the left to inspect exact distance, volumetric weight, and GST charges.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>Distance ({result.distanceSource === 'google_routes_api' ? 'Google Routes API' : 'Corridor Estimate'})</span>
                  <span className="tabular-nums">{result.quote.distanceKm} km</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>Chargeable Weight (Actual {result.quote.actualWeightKg} kg / Vol {result.quote.volumetricWeightKg} kg)</span>
                  <span className="tabular-nums">{result.quote.chargeableWeightKg} kg</span>
                </div>
                <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                  <div className="flex justify-between"><span>Base Vehicle Fare</span><span className="font-mono tabular-nums">₹{result.quote.baseChargeInr.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between"><span>Distance Charge</span><span className="font-mono tabular-nums">₹{result.quote.distanceChargeInr.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between"><span>Weight Charge</span><span className="font-mono tabular-nums">₹{result.quote.weightChargeInr.toLocaleString('en-IN')}</span></div>
                  {result.quote.addonsChargeInr > 0 && (
                    <div className="flex justify-between"><span>Speed / Insurance / COD Add-ons</span><span className="font-mono tabular-nums">₹{result.quote.addonsChargeInr.toLocaleString('en-IN')}</span></div>
                  )}
                  <div className="flex justify-between"><span>Subtotal</span><span className="font-mono tabular-nums">₹{result.quote.subtotalInr.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between"><span>GST (18%)</span><span className="font-mono tabular-nums">₹{result.quote.gstInr.toLocaleString('en-IN')}</span></div>
                </div>
                <div className="border-t border-slate-200 pt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-sm font-bold text-[#0F1F3D]">Total Payable</span>
                    <p className="text-[11px] text-slate-500">Est. transit: {result.estimatedTransitDays === 0 ? 'Same Day' : `${result.estimatedTransitDays} days`}</p>
                  </div>
                  <span className="text-2xl font-bold text-[#0F1F3D] font-mono tabular-nums">
                    ₹{result.quote.totalAmountInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <Link
                  href={`/book?pickupCity=${encodeURIComponent(pickupCity)}&deliveryCity=${encodeURIComponent(deliveryCity)}&vehicleCategory=${encodeURIComponent(vehicleCategory)}&weightKg=${encodeURIComponent(weightKg)}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
                >
                  Proceed to Book This Load <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Full 12 Vehicle Rate Card Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#0F1F3D]">Published Fleet Tariff Schedule</h2>
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Volumetric Formula: (L × W × H cm) / 5000</span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4">Vehicle Category</th>
                  <th className="py-3 px-4">Max Capacity</th>
                  <th className="py-3 px-4">Dimensions</th>
                  <th className="py-3 px-4">Base Fare</th>
                  <th className="py-3 px-4">Per Km</th>
                  <th className="py-3 px-4">Per Kg</th>
                  <th className="py-3 px-4">Express ×</th>
                  <th className="py-3 px-4">Ideal Use Case</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {VEHICLE_CATEGORIES.map((v) => {
                  const live = rules.find((r) => r.vehicleCategory === v.category);
                  return (
                    <tr key={v.category} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-[#0F1F3D]">{v.category}</td>
                      <td className="py-3 px-4 font-mono tabular-nums">{v.capacityKg.toLocaleString('en-IN')} kg</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">{v.dimensionsFt}</td>
                      <td className="py-3 px-4 font-mono tabular-nums">₹{(live?.baseFareInr ?? v.baseFareInr).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 font-mono tabular-nums">₹{live?.perKmInr ?? v.perKmInr}/km</td>
                      <td className="py-3 px-4 font-mono tabular-nums">₹{live?.perKgInr ?? 2}/kg</td>
                      <td className="py-3 px-4 font-mono tabular-nums">{live?.expressMultiplier ?? 1.3}x</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{v.idealFor}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
