import { db } from './index.ts';
import { pricingRules, serviceAreas, vehicles } from './schema.ts';
import { VEHICLE_CATEGORIES } from '@/src/lib/constants.ts';

export async function ensureReferenceData() {
  try {
    const existingRules = await db.select().from(pricingRules).limit(1);
    if (!existingRules.length) {
      for (const spec of VEHICLE_CATEGORIES) {
        await db
          .insert(pricingRules)
          .values({
            vehicleCategory: spec.category,
            baseFareInr: spec.baseFareInr,
            perKmInr: spec.perKmInr,
            perKgInr: spec.capacityKg <= 500 ? 2 : 3,
            expressMultiplier: spec.capacityKg >= 4000 ? 1.25 : 1.35,
            gstPercent: 18,
            insurancePercent: 1.5,
          })
          .onConflictDoNothing();
      }
    }
    const existingVehicles = await db.select().from(vehicles).limit(1);
    if (!existingVehicles.length) {
      const cities = ['New Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Hyderabad', 'Ahmedabad', 'Pune', 'Gurugram', 'Kolkata', 'Jaipur', 'Noida', 'Navi Mumbai'];
      for (let i = 0; i < VEHICLE_CATEGORIES.length; i++) {
        const spec = VEHICLE_CATEGORIES[i];
        await db
          .insert(vehicles)
          .values({
            registrationNumber: `IN-0${(i % 9) + 1}-LL-${1001 + i}`,
            category: spec.category,
            capacityKg: spec.capacityKg,
            volumeCft: spec.volumeCft,
            baseRateInr: spec.baseFareInr,
            perKmRateInr: spec.perKmInr,
            status: 'available',
            currentCity: cities[i % cities.length],
          })
          .onConflictDoNothing();
      }
    }
    const existingAreas = await db.select().from(serviceAreas).limit(1);
    if (!existingAreas.length) {
      await db
        .insert(serviceAreas)
        .values([
          { pincode: '110001', city: 'New Delhi', state: 'Delhi', zone: 'North', hubName: 'Delhi NCR Mega Hub', pickupAvailable: true, deliveryAvailable: true, expressEligible: true, codEligible: true, estimatedDaysBase: 1 },
          { pincode: '400001', city: 'Mumbai', state: 'Maharashtra', zone: 'West', hubName: 'Mumbai Bhiwandi Gateway', pickupAvailable: true, deliveryAvailable: true, expressEligible: true, codEligible: true, estimatedDaysBase: 1 },
          { pincode: '560001', city: 'Bengaluru', state: 'Karnataka', zone: 'South', hubName: 'Bengaluru Nelamangala Hub', pickupAvailable: true, deliveryAvailable: true, expressEligible: true, codEligible: true, estimatedDaysBase: 1 },
        ])
        .onConflictDoNothing();
    }
  } catch (err) {
    console.error('Reference data check failed:', err);
  }
}
