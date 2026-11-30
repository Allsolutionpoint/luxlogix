export const BRAND = {
  name: 'LuxLogix',
  tagline: 'Smart Moves. Greener Future.',
  subTagline: 'Loads For All India · Your Load, Our Commitment',
  phone: '9354891393',
  phoneHref: 'tel:+919354891393',
  whatsappHref: 'https://wa.me/919354891393?text=Hello%20LuxLogix%2C%20I%20need%20assistance%20with%20a%20shipment.',
  email: 'connect@luxlogix.co',
  domain: 'luxlogix.co',
  supportHours: '24x7 Pan India Support',
  ownerAdminEmail: 'pankajkashyap8747@gmail.com',
} as const;

export interface ServiceDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  category: 'Freight' | 'Express & Parcel' | 'Enterprise' | 'Infrastructure';
  summary: string;
  description: string;
  transitSla: string;
  recommendedVehicles: string[];
  startingRateLabel: string;
  benefits: string[];
  pricingNotes: string[];
  useCases: string[];
}

export const LOGISTICS_SERVICES: ServiceDefinition[] = [
  {
    slug: 'full-truck-load',
    title: 'Full Truck Load (FTL)',
    shortTitle: 'FTL Freight',
    category: 'Freight',
    summary: 'Dedicated closed-body containers and commercial trucks for point-to-point bulk interstate freight.',
    description:
      'Dedicated vehicles from 14 Feet trucks to 22 Feet closed-body containers moving directly from your loading dock to destination warehouse with zero hub re-handling.',
    transitSla: '24–72 Hours Interstate',
    recommendedVehicles: ['14 Feet Truck', '17 Feet Truck', '22 Feet Truck', '22 Feet Container', 'Container Truck'],
    startingRateLabel: 'From ₹2,200 base + ₹36/km',
    benefits: [
      'Zero transshipment or intermediate sorting delays',
      'GPS-tracked dedicated vehicle with sealed e-lock compliance',
      'Flexible dock-in scheduling and GST e-Waybill support',
      'Direct driver assignment with live delivery proof (POD)',
    ],
    pricingNotes: [
      'Priced by vehicle category, route distance (km), and delivery speed',
      'Transparent toll-corridor and GST calculation shown prior to confirmation',
    ],
    useCases: ['Factory-to-depot dispatch', 'FMCG wholesale replenishment', 'Industrial machinery & bulk pallets'],
  },
  {
    slug: 'part-truck-load',
    title: 'Part Truck Load (PTL)',
    shortTitle: 'PTL Cargo',
    category: 'Freight',
    summary: 'Pay only for the pallet space and weight you ship across consolidated pan-India trunk routes.',
    description:
      'Cost-optimized shared linehaul freight for shipments between 50 kg and 3,500 kg. Cargo moves through LuxLogix sorting hubs with barcoded scan checkpoints.',
    transitSla: '2–5 Business Days',
    recommendedVehicles: ['Tata Ace', 'Pickup Truck', 'Mini Truck', '14 Feet Truck'],
    startingRateLabel: 'From ₹550 base + ₹3/kg',
    benefits: [
      'Up to 40% savings compared to booking an entire truck',
      'Scheduled daily departures connecting 28 States & 8 UTs',
      'Volumetric and actual weight transparency before booking',
      'Hub-to-hub or full door-to-door pickup and delivery',
    ],
    pricingNotes: [
      'Calculated using chargeable weight (higher of actual vs. volumetric weight)',
      'Consolidation discounts apply automatically for recurring business lanes',
    ],
    useCases: ['Distributor stock transfers', 'Auto spare parts', 'Textile & apparel cartons'],
  },
  {
    slug: 'parcel-delivery',
    title: 'Parcel Delivery',
    shortTitle: 'Parcel Delivery',
    category: 'Express & Parcel',
    summary: 'Reliable door-to-door parcel shipping for documents, retail boxes, and personal consignments.',
    description:
      'Safe, barcoded parcel movement from 0.5 kg to 50 kg across metro, Tier 2, and Tier 3 Indian PIN codes with digital signature verification.',
    transitSla: '2–4 Business Days',
    recommendedVehicles: ['Two Wheeler', 'Three Wheeler', 'Tata Ace'],
    startingRateLabel: 'From ₹120 base + ₹8/km',
    benefits: [
      'Doorstep pickup with tamper-evident airway bill tracking',
      'OTP & photo Proof of Delivery on every consignment',
      'Cash on Delivery (COD) and prepaid UPI/Card support',
      'Real-time status alerts at every sorting scan',
    ],
    pricingNotes: [
      'Starts at ₹120 base tariff for local and intra-zone parcels',
      'Optional 1.5% transit insurance for high-value electronics or documents',
    ],
    useCases: ['D2C customer parcels', 'Legal & financial documents', 'Sample kits & retail orders'],
  },
  {
    slug: 'express-delivery',
    title: 'Express Delivery',
    shortTitle: 'Express Cargo',
    category: 'Express & Parcel',
    summary: 'Time-definite priority air and surface express corridors for urgent commercial and medical cargo.',
    description:
      'Accelerated transit with priority hub clearance, dedicated express linehaul, and same-day/next-day metro connectivity.',
    transitSla: 'Same Day / Next Day (12–36 Hours)',
    recommendedVehicles: ['Two Wheeler', 'Three Wheeler', 'Tata Ace', 'Pickup Truck'],
    startingRateLabel: '1.30x–1.65x Priority Tariff',
    benefits: [
      'Priority dispatch slot and expedited sorting clearance',
      'Dedicated SLA monitoring for urgent spare parts and medical supplies',
      'Live driver GPS sharing when actively out for delivery',
      '24x7 escalation desk on 9354891393',
    ],
    pricingNotes: [
      'Calculated transparently using vehicle base rate + express speed multiplier',
      'Same-day intra-city & metro-to-metro options available on eligible PIN codes',
    ],
    useCases: ['Critical AOG / machinery spares', 'Diagnostic & pharma cold-chain boxes', 'Urgent retail restocks'],
  },
  {
    slug: 'b2b-logistics',
    title: 'B2B Logistics',
    shortTitle: 'B2B Logistics',
    category: 'Enterprise',
    summary: 'Contracted enterprise supply chain movement with GST invoicing, e-Waybill compliance, and SLA reporting.',
    description:
      'Built for manufacturers, wholesalers, and corporate procurement teams requiring predictable dock-to-dock replenishment and consolidated monthly billing.',
    transitSla: 'Scheduled SLA Corridors',
    recommendedVehicles: ['Mini Truck', '14 Feet Truck', '17 Feet Truck', '22 Feet Truck', 'Container Truck'],
    startingRateLabel: 'Custom Tariff & Spot Quotes',
    benefits: [
      'GST-compliant tax invoices generated automatically on every order',
      'Dedicated account support and multi-location address book',
      'Appointment-based mall, factory, and warehouse deliveries',
      'Role-based corporate portal with downloadable shipment ledgers',
    ],
    pricingNotes: [
      'Instant spot rates online or custom lane contracts via Business Partner desk',
      '18% GST itemized clearly on every invoice',
    ],
    useCases: ['Modern trade & retail chains', 'Industrial component suppliers', 'Pharma & consumer goods distribution'],
  },
  {
    slug: 'b2c-delivery',
    title: 'B2C Delivery',
    shortTitle: 'B2C Delivery',
    category: 'Express & Parcel',
    summary: 'Consumer-first doorstep delivery with SMS/email status alerts, rescheduling, and COD reconciliation.',
    description:
      'Seamless last-mile delivery across Indian residential PIN codes with trained verified drivers and contactless digital POD.',
    transitSla: '1–4 Business Days',
    recommendedVehicles: ['Two Wheeler', 'Three Wheeler', 'Tata Ace'],
    startingRateLabel: 'From ₹120 base',
    benefits: [
      'High first-attempt delivery rate across Tier 1, 2 & 3 cities',
      'UPI, Card, Net Banking, and Cash on Delivery collection',
      'Instant customer tracking link with live hub updates',
      'Transparent cancellation & refund workflow',
    ],
    pricingNotes: [
      'COD handling fee ₹75 flat where PIN code supports COD',
      'Volume-friendly per-kg rates for growing direct brands',
    ],
    useCases: ['Direct-to-consumer brands', 'Subscription boxes', 'Local marketplace fulfillment'],
  },
  {
    slug: 'ecommerce-logistics',
    title: 'E-commerce Logistics',
    shortTitle: 'E-Commerce',
    category: 'Enterprise',
    summary: 'End-to-end forward shipping, reverse pickup (RTO), and fulfillment hub sorting for online sellers.',
    description:
      'Scale your online store across India with volumetric weight optimization, automated airway bill generation, and fast COD settlements.',
    transitSla: '1–3 Days Metro · 3–5 Days Rest of India',
    recommendedVehicles: ['Two Wheeler', 'Three Wheeler', 'Tata Ace', 'Pickup Truck'],
    startingRateLabel: 'From ₹120 base + ₹2/kg',
    benefits: [
      'Pan-India serviceable PIN code pre-check before dispatch',
      'Forward & reverse logistics with quality-check pickup',
      'Centralized order booking and invoice history dashboard',
      'Support for multi-piece and fragile SKU packaging',
    ],
    pricingNotes: [
      'Transparent slab pricing based on dead vs. volumetric weight',
      'Zero hidden fuel surcharges in online estimator',
    ],
    useCases: ['D2C Shopify/WooCommerce stores', 'Marketplace sellers', 'Electronics & fashion brands'],
  },
  {
    slug: 'door-to-door-delivery',
    title: 'Door-to-Door Delivery',
    shortTitle: 'Door-to-Door',
    category: 'Express & Parcel',
    summary: 'Single-booking pickup from sender doorstep to final receiver gate with zero terminal visits required.',
    description:
      'Complete first-mile pickup, intercity linehaul, and last-mile doorstep handover managed by verified LuxLogix fleet partners.',
    transitSla: '1–5 Business Days',
    recommendedVehicles: ['Two Wheeler', 'Tata Ace', 'Pickup Truck', 'Mini Truck'],
    startingRateLabel: 'From ₹120 base',
    benefits: [
      'Verified driver collects directly from your home, shop, or warehouse',
      'Real-time status progression across 8 transparent milestones',
      'Optional transit protection and document upload',
      'Customer support tickets linked directly to tracking ID',
    ],
    pricingNotes: [
      'Pickup and doorstep delivery included in calculated distance & base fare',
      'No separate first-mile pickup fee',
    ],
    useCases: ['Household goods & appliances', 'SME shop-to-customer orders', 'Inter-office equipment transfer'],
  },
  {
    slug: 'heavy-goods-transportation',
    title: 'Heavy Goods Transportation',
    shortTitle: 'Heavy Goods',
    category: 'Freight',
    summary: 'High-payload 19ft to 22ft Containers and Heavy Commercial Vehicles engineered for industrial & over-dimensional cargo.',
    description:
      'Specialized heavy haulage for construction materials, turbines, steel coils, and industrial equipment across national highway corridors.',
    transitSla: '3–7 Days Pan India',
    recommendedVehicles: ['19 Feet Truck', '22 Feet Truck', '22 Feet Container', 'Heavy Commercial Vehicle'],
    startingRateLabel: 'From ₹3,400–₹9,500 base',
    benefits: [
      'High-capacity axles up to 25,000 kg payload',
      'Route survey and highway toll-corridor optimization',
      'Verified commercial HMV drivers with valid national permits',
      'E-Waybill and cargo document attachment during booking',
    ],
    pricingNotes: [
      'Priced by heavy vehicle class, total route kilometers, and tonnage',
      'Mandatory transit insurance option recommended for industrial equipment',
    ],
    useCases: ['CNC & factory machinery', 'Construction & EPC materials', 'Solar & power infrastructure'],
  },
  {
    slug: 'commercial-goods-transportation',
    title: 'Commercial Goods Transportation',
    shortTitle: 'Commercial Goods',
    category: 'Freight',
    summary: 'Daily commercial fleet dispatch for wholesale markets, mandis, hardware, and industrial estates.',
    description:
      'Dependable intra-city and inter-city commercial haulage tailored for traders, distributors, and MSMEs across India.',
    transitSla: 'Same Day – 3 Days',
    recommendedVehicles: ['Three Wheeler', 'Tata Ace', 'Pickup Truck', 'Mini Truck', '14 Feet Truck'],
    startingRateLabel: 'From ₹280 base + ₹14/km',
    benefits: [
      'On-demand Tata Ace, Pickup, and Mini Truck availability',
      'Fast driver matching and transparent per-km billing',
      'Saved warehouse addresses for 1-click repeat bookings',
      'Digital GST receipts for input tax credit',
    ],
    pricingNotes: [
      'Clear per-km and base fare schedule published openly on Pricing page',
      'Pay via UPI, Corporate Card, Net Banking, or COD',
    ],
    useCases: ['Wholesale market distribution', 'Hardware & electrical supplies', 'FMCG & beverage stockists'],
  },
  {
    slug: 'warehouse-and-storage',
    title: 'Warehouse & Storage',
    shortTitle: 'Warehousing',
    category: 'Infrastructure',
    summary: 'Strategic multi-city sorting hubs, pallet storage, cross-docking, and inventory staging across India.',
    description:
      'Position inventory closer to end customers across Delhi NCR, Mumbai Bhiwandi, Bengaluru, Chennai, Hyderabad, and Kolkata hubs.',
    transitSla: 'Flexible Short & Long-Term',
    recommendedVehicles: ['14 Feet Truck', '17 Feet Truck', 'Container Truck'],
    startingRateLabel: 'Custom Hub Storage + Linehaul',
    benefits: [
      '24/7 CCTV surveillance and fire-compliant pallet racking',
      'Seamless cross-docking into FTL, PTL, and last-mile fleets',
      'Dedicated inbound & outbound dock scheduling',
      'Ideal for seasonal inventory surges and regional fulfillment',
    ],
    pricingNotes: [
      'Book inbound transport online or request custom sq. ft. storage allocation',
      'Integrated dispatch directly from storage hub to customer PIN codes',
    ],
    useCases: ['Regional buffer inventory', 'Cross-docking distribution', 'Import container destuffing'],
  },
  {
    slug: 'interstate-transportation',
    title: 'Interstate Transportation',
    shortTitle: 'Interstate Freight',
    category: 'Freight',
    summary: 'National permit fleet connecting all 28 Indian States and 8 Union Territories on scheduled trunk lanes.',
    description:
      'Cross-border state logistics with complete e-Waybill documentation, border check-post clearance expertise, and predictable transit SLAs.',
    transitSla: '2–6 Days Cross-Country',
    recommendedVehicles: ['14 Feet Truck', '17 Feet Truck', '19 Feet Truck', '22 Feet Truck', '22 Feet Container', 'Container Truck'],
    startingRateLabel: 'From ₹2,200 base + ₹36/km',
    benefits: [
      'All-India National Permit vehicles with weatherproof containers',
      'Connected sorting hubs in North, West, South, East, Central & North-East',
      'Live milestone tracking from origin pickup to destination state',
      'Verified GST billing and cargo document management',
    ],
    pricingNotes: [
      'Distance computed accurately via Google Maps Routes / Geocoding corridors',
      'Transparent base + distance + weight breakdown before booking',
    ],
    useCases: ['Delhi–Mumbai–Bengaluru golden corridor', 'North-East & Hill State supply lines', 'Pan-India dealer rollouts'],
  },
];

export interface VehicleCategorySpec {
  category: string;
  capacityKg: number;
  volumeCft: number;
  dimensionsFt: string;
  idealFor: string;
  baseFareInr: number;
  perKmInr: number;
}

export const VEHICLE_CATEGORIES: VehicleCategorySpec[] = [
  { category: 'Two Wheeler', capacityKg: 20, volumeCft: 4, dimensionsFt: '1.5 × 1.5 × 1.5 ft', idealFor: 'Urgent documents, small parcels, medicines', baseFareInr: 120, perKmInr: 8 },
  { category: 'Three Wheeler', capacityKg: 500, volumeCft: 75, dimensionsFt: '5.5 × 4.5 × 3 ft', idealFor: 'City retail cartons & light commercial loads', baseFareInr: 280, perKmInr: 14 },
  { category: 'Tata Ace', capacityKg: 750, volumeCft: 150, dimensionsFt: '7 × 4.8 × 4.5 ft', idealFor: 'E-commerce hubs, appliance & shop deliveries', baseFareInr: 550, perKmInr: 20 },
  { category: 'Pickup Truck', capacityKg: 1250, volumeCft: 220, dimensionsFt: '8 × 5 × 5.5 ft', idealFor: 'Commercial traders, furniture & hardware', baseFareInr: 750, perKmInr: 24 },
  { category: 'Mini Truck', capacityKg: 2000, volumeCft: 340, dimensionsFt: '10 × 6 × 5.5 ft', idealFor: 'Intra-state PTL & wholesale pallets', baseFareInr: 950, perKmInr: 28 },
  { category: '14 Feet Truck', capacityKg: 4000, volumeCft: 620, dimensionsFt: '14 × 6.5 × 6.8 ft', idealFor: 'Interstate FMCG, electronics & pharma', baseFareInr: 2200, perKmInr: 36 },
  { category: '17 Feet Truck', capacityKg: 5500, volumeCft: 780, dimensionsFt: '17 × 6.8 × 6.8 ft', idealFor: 'Medium FTL & multi-pallet distribution', baseFareInr: 2800, perKmInr: 42 },
  { category: '19 Feet Truck', capacityKg: 7000, volumeCft: 950, dimensionsFt: '19 × 7 × 7.2 ft', idealFor: 'Industrial goods & auto components', baseFareInr: 3400, perKmInr: 48 },
  { category: '22 Feet Truck', capacityKg: 9000, volumeCft: 1180, dimensionsFt: '22 × 7.5 × 7.2 ft', idealFor: 'High-volume B2B & regional hub transfers', baseFareInr: 4200, perKmInr: 56 },
  { category: '22 Feet Container', capacityKg: 12000, volumeCft: 1450, dimensionsFt: '22 × 8 × 8 ft', idealFor: 'Weatherproof 22ft container trunk FTL corridors', baseFareInr: 5200, perKmInr: 64 },
  { category: 'Container Truck', capacityKg: 14000, volumeCft: 1650, dimensionsFt: '22 × 8 × 8.5 ft', idealFor: 'High-cube weatherproof 22ft interstate container cargo', baseFareInr: 5800, perKmInr: 68 },
  { category: 'Heavy Commercial Vehicle', capacityKg: 25000, volumeCft: 2800, dimensionsFt: '40 ft Flatbed / Multi-Axle', idealFor: 'Heavy machinery, steel & EPC infrastructure', baseFareInr: 9500, perKmInr: 95 },
];

export const SHIPMENT_STATUS_STAGES = [
  { key: 'order_booked', label: 'Order Booked', description: 'Consignment registered and airway bill generated.' },
  { key: 'pickup_scheduled', label: 'Pickup Scheduled', description: 'Pickup slot confirmed at origin hub.' },
  { key: 'driver_assigned', label: 'Driver Assigned', description: 'Verified fleet partner and vehicle assigned.' },
  { key: 'shipment_picked_up', label: 'Shipment Picked Up', description: 'Cargo collected and scanned at origin.' },
  { key: 'in_transit', label: 'In Transit', description: 'Moving on scheduled highway corridor.' },
  { key: 'reached_sorting_hub', label: 'Reached Sorting Hub', description: 'Arrived at regional sorting facility for final leg.' },
  { key: 'out_for_delivery', label: 'Out for Delivery', description: 'Assigned to last-mile vehicle for doorstep drop.' },
  { key: 'delivered', label: 'Delivered', description: 'Handed over with Proof of Delivery verification.' },
] as const;

export const INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const;

export const INDIA_CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'new delhi': { lat: 28.6139, lng: 77.209 },
  delhi: { lat: 28.6139, lng: 77.209 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  noida: { lat: 28.5355, lng: 77.391 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  'navi mumbai': { lat: 19.033, lng: 73.0297 },
  pune: { lat: 18.5204, lng: 73.8567 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  surat: { lat: 21.1702, lng: 72.8311 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  lucknow: { lat: 26.8467, lng: 80.9462 },
  chandigarh: { lat: 30.7333, lng: 76.7794 },
  nagpur: { lat: 21.1458, lng: 79.0882 },
  indore: { lat: 22.7196, lng: 75.8577 },
  bhopal: { lat: 23.2599, lng: 77.4126 },
  kochi: { lat: 9.9312, lng: 76.2673 },
  coimbatore: { lat: 11.0168, lng: 76.9558 },
  visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  patna: { lat: 25.5941, lng: 85.1376 },
  bhubaneswar: { lat: 20.2961, lng: 85.8245 },
  guwahati: { lat: 26.1445, lng: 91.7362 },
  ranchi: { lat: 23.3441, lng: 85.3096 },
  raipur: { lat: 21.2514, lng: 81.6296 },
  ludhiana: { lat: 30.901, lng: 75.8573 },
  dehradun: { lat: 30.3165, lng: 78.0322 },
  jammu: { lat: 32.7266, lng: 74.857 },
  shimla: { lat: 31.1048, lng: 77.1734 },
  panaji: { lat: 15.4909, lng: 73.8278 },
  shillong: { lat: 25.5788, lng: 91.8933 },
  aizawl: { lat: 23.7271, lng: 92.7176 },
  'port blair': { lat: 11.6234, lng: 92.7265 },
};
