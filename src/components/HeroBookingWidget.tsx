'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calculator, CheckCircle2, Loader2 } from 'lucide-react';
import { LOGISTICS_SERVICES, VEHICLE_CATEGORIES } from '@/src/lib/constants.ts';
import type { QuoteBreakdown } from '@/src/lib/pricing.ts';

export function HeroBookingWidget() {
  const router = useRouter();
  const [pickupLocation, setPickupLocation] = useState('New Delhi');
  const [deliveryLocation, setDeliveryLocation] = useState('Mumbai');
  const [pickupAddress, setPickupAddress] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [shipmentType, setShipmentType] = useState('Full Truck Load (FTL)');
  const [weightKg, setWeightKg] = useState('250');
  const [lengthCm, setLengthCm] = useState('120');
  const [widthCm, setWidthCm] = useState('80');
  const [heightCm, setHeightCm] = useState('80');
  const [pickupDate, setPickupDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [deliveryPreference, setDeliveryPreference] = useState<'standard' | 'express' | 'same_day'>('standard');
  const [contactInfo, setContactInfo] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState('Tata Ace');

  const [quote, setQuote] = useState<QuoteBreakdown | null>(null);
  const [transitDays, setTransitDays] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleEstimate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickupCity: pickupLocation,
          deliveryCity: deliveryLocation,
          vehicleCategory,
          weightKg: Number(weightKg) || 10,
          lengthCm: Number(lengthCm) || 30,
          widthCm: Number(widthCm) || 30,
          heightCm: Number(heightCm) || 30,
          deliverySpeed: deliveryPreference,
          insuranceSelected: false,
          codSelected: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to compute estimate.');
      } else {
        setQuote(data.quote);
        setTransitDays(data.estimatedTransitDays);
      }
    } catch {
      setError('Network error while calculating freight quote.');
    } finally {
      setLoading(false);
    }
  }

  function proceedToFullBooking() {
    const params = new URLSearchParams({
      pickupCity: pickupLocation,
      deliveryCity: deliveryLocation,
      pickupAddress,
      deliveryAddress,
      shipmentType,
      vehicleCategory,
      weightKg,
      lengthCm,
      widthCm,
      heightCm,
      pickupDate,
      deliverySpeed: deliveryPreference,
      contact: contactInfo,
    });
    router.push(`/book?${params.toString()}`);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100">
        <div>
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] leading-[1.3]">Instant Shipment Estimate &amp; Booking</h2>
          <p className="text-[12px] font-medium text-slate-600 mt-1">Live corridor rate calculation with GST transparency</p>
        </div>
        <span className="text-[12px] font-medium text-[#017A2B] shrink-0">Pan India</span>
      </div>

      <form onSubmit={handleEstimate} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Pickup Location (City / PIN)</label>
            <input
              type="text"
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="e.g. New Delhi"
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Delivery Location (City / PIN)</label>
            <input
              type="text"
              required
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              placeholder="e.g. Mumbai"
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Pickup Address</label>
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Street, Warehouse, Landmark"
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Delivery Address</label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Receiver street, Industrial Area"
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Shipment Type</label>
            <select
              value={shipmentType}
              onChange={(e) => setShipmentType(e.target.value)}
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
            >
              {LOGISTICS_SERVICES.map((svc) => (
                <option key={svc.slug} value={svc.title}>
                  {svc.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Vehicle Category</label>
            <select
              value={vehicleCategory}
              onChange={(e) => setVehicleCategory(e.target.value)}
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
            >
              {VEHICLE_CATEGORIES.map((v) => (
                <option key={v.category} value={v.category}>
                  {v.category} (up to {v.capacityKg.toLocaleString('en-IN')} kg)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Weight (kg)</label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              required
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full px-3 py-2 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Length (cm)</label>
            <input
              type="number"
              min="1"
              required
              value={lengthCm}
              onChange={(e) => setLengthCm(e.target.value)}
              className="w-full px-2.5 py-2 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Width (cm)</label>
            <input
              type="number"
              min="1"
              required
              value={widthCm}
              onChange={(e) => setWidthCm(e.target.value)}
              className="w-full px-2.5 py-2 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Height (cm)</label>
            <input
              type="number"
              min="1"
              required
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full px-2.5 py-2 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Pickup Date</label>
            <input
              type="date"
              required
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full px-3 py-2 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Delivery Preference</label>
            <select
              value={deliveryPreference}
              onChange={(e) => setDeliveryPreference(e.target.value as 'standard' | 'express' | 'same_day')}
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#01A039]"
            >
              <option value="standard">Standard Surface</option>
              <option value="express">Express Priority</option>
              <option value="same_day">Same-Day Metro</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Contact Mobile / Email</label>
            <input
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="Mobile or email"
              className="w-full px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]"
            />
          </div>
        </div>

        {error && (
          <p className="text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4 text-[#01A039]" />}
            Calculate Rate
          </button>
          <button
            type="button"
            onClick={proceedToFullBooking}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-lg transition-colors whitespace-nowrap"
          >
            Book Shipment
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {quote && (
          <div className="mt-3 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 font-medium text-[#0F1F3D]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Estimated Total (incl. 18% GST):{' '}
                <span className="text-[18px] font-bold font-heading text-[#0F1F3D] tabular-nums">
                  ₹{quote.totalAmountInr.toLocaleString('en-IN')}
                </span>
              </p>
              <p className="text-slate-600 font-normal tabular-nums">
                {quote.distanceKm} km · Chargeable {quote.chargeableWeightKg} kg · Est. {transitDays === 0 ? 'Same Day' : `${transitDays} day(s)`}
              </p>
            </div>
            <button
              type="button"
              onClick={proceedToFullBooking}
              className="text-[14px] font-semibold text-[#017A2B] underline underline-offset-4 hover:text-[#01822E]"
            >
              Confirm &amp; Pay →
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
