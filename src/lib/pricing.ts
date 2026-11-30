import { INDIA_CITY_COORDS } from '@/src/lib/constants.ts';

export interface PricingRuleInput {
  vehicleCategory: string;
  baseFareInr: number;
  perKmInr: number;
  perKgInr: number;
  expressMultiplier: number;
  gstPercent: number;
  insurancePercent: number;
}

export interface QuoteInput {
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  distanceKm: number;
  deliverySpeed: 'standard' | 'express' | 'same_day';
  insuranceSelected: boolean;
  codSelected: boolean;
  rule: PricingRuleInput;
}

export interface QuoteBreakdown {
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  distanceKm: number;
  baseChargeInr: number;
  distanceChargeInr: number;
  weightChargeInr: number;
  speedSurchargeInr: number;
  addonsChargeInr: number;
  subtotalInr: number;
  gstInr: number;
  totalAmountInr: number;
}

export function calculateShipmentQuote(input: QuoteInput): QuoteBreakdown {
  const actualWeightKg = Math.max(0.5, Number(input.weightKg) || 1);
  const lengthCm = Math.max(1, Number(input.lengthCm) || 10);
  const widthCm = Math.max(1, Number(input.widthCm) || 10);
  const heightCm = Math.max(1, Number(input.heightCm) || 10);

  const volumetricWeightKg = Number(((lengthCm * widthCm * heightCm) / 5000).toFixed(2));
  const chargeableWeightKg = Number(Math.max(actualWeightKg, volumetricWeightKg).toFixed(2));
  const distanceKm = Math.max(5, Math.round(input.distanceKm));

  const baseChargeInr = input.rule.baseFareInr;
  const distanceChargeInr = Math.round(distanceKm * input.rule.perKmInr);
  const weightChargeInr = Math.round(chargeableWeightKg * input.rule.perKgInr);

  const freightBase = baseChargeInr + distanceChargeInr + weightChargeInr;
  let speedMultiplier = 1;
  if (input.deliverySpeed === 'express') {
    speedMultiplier = input.rule.expressMultiplier || 1.35;
  } else if (input.deliverySpeed === 'same_day') {
    speedMultiplier = 1.65;
  }

  const speedSurchargeInr = Math.round(freightBase * (speedMultiplier - 1));
  const insuranceFee = input.insuranceSelected
    ? Math.max(75, Math.round((freightBase + speedSurchargeInr) * (input.rule.insurancePercent / 100)))
    : 0;
  const codFee = input.codSelected ? 75 : 0;
  const addonsChargeInr = speedSurchargeInr + insuranceFee + codFee;

  const subtotalInr = freightBase + addonsChargeInr;
  const gstInr = Math.round(subtotalInr * (input.rule.gstPercent / 100));
  const totalAmountInr = subtotalInr + gstInr;

  return {
    actualWeightKg,
    volumetricWeightKg,
    chargeableWeightKg,
    distanceKm,
    baseChargeInr,
    distanceChargeInr,
    weightChargeInr,
    speedSurchargeInr,
    addonsChargeInr,
    subtotalInr,
    gstInr,
    totalAmountInr,
  };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Road factor 1.24x over great-circle distance for Indian highway networks
  return Math.max(12, Math.round(R * c * 1.24));
}

export function estimateCityCorridor(
  pickupCity: string,
  deliveryCity: string
): {
  distanceKm: number;
  pickupCoords: { lat: number; lng: number } | null;
  deliveryCoords: { lat: number; lng: number } | null;
} {
  const p = INDIA_CITY_COORDS[pickupCity.trim().toLowerCase()] || null;
  const d = INDIA_CITY_COORDS[deliveryCity.trim().toLowerCase()] || null;
  if (p && d) {
    const dist = pickupCity.trim().toLowerCase() === deliveryCity.trim().toLowerCase() ? 18 : haversineKm(p.lat, p.lng, d.lat, d.lng);
    return { distanceKm: dist, pickupCoords: p, deliveryCoords: d };
  }
  return {
    distanceKm: pickupCity.trim().toLowerCase() === deliveryCity.trim().toLowerCase() ? 20 : 650,
    pickupCoords: p,
    deliveryCoords: d,
  };
}
