import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  phone: text('phone'),
  role: text('role').notNull().default('customer'), // 'customer' | 'driver' | 'admin'
  passwordHash: text('password_hash'),
  resetTokenHash: text('reset_token_hash'),
  resetTokenExpiresAt: timestamp('reset_token_expires_at'),
  companyName: text('company_name'),
  gstNumber: text('gst_number'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedAddresses = pgTable('saved_addresses', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .references(() => users.uid, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  contactName: text('contact_name').notNull(),
  contactPhone: text('contact_phone').notNull(),
  addressLine: text('address_line').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  pincode: text('pincode').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const drivers = pgTable('drivers', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .unique()
    .references(() => users.uid, { onDelete: 'cascade' }),
  fullName: text('full_name').notNull(),
  mobile: text('mobile').notNull(),
  email: text('email').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  licenceNumber: text('licence_number').notNull(),
  vehicleType: text('vehicle_type').notNull(),
  vehicleRegNumber: text('vehicle_reg_number').notNull(),
  idDocumentRef: text('id_document_ref'),
  licenceDocName: text('licence_doc_name'),
  vehicleDocName: text('vehicle_doc_name'),
  profilePhotoName: text('profile_photo_name'),
  verificationStatus: text('verification_status').notNull().default('pending'), // 'pending' | 'approved' | 'rejected'
  availabilityStatus: text('availability_status').notNull().default('offline'), // 'available' | 'on_delivery' | 'offline'
  gpsConsent: boolean('gps_consent').notNull().default(false),
  currentLat: doublePrecision('current_lat'),
  currentLng: doublePrecision('current_lng'),
  lastLocationAt: timestamp('last_location_at'),
  totalEarningsInr: integer('total_earnings_inr').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  registrationNumber: text('registration_number').notNull().unique(),
  category: text('category').notNull(),
  capacityKg: integer('capacity_kg').notNull(),
  volumeCft: integer('volume_cft').notNull(),
  baseRateInr: integer('base_rate_inr').notNull(),
  perKmRateInr: integer('per_km_rate_inr').notNull(),
  status: text('status').notNull().default('available'), // 'available' | 'assigned' | 'in_transit' | 'maintenance'
  assignedDriverId: integer('assigned_driver_id').references(() => drivers.id, {
    onDelete: 'set null',
  }),
  currentCity: text('current_city').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const serviceAreas = pgTable('service_areas', {
  id: serial('id').primaryKey(),
  pincode: text('pincode').notNull().unique(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  zone: text('zone').notNull(),
  hubName: text('hub_name').notNull(),
  pickupAvailable: boolean('pickup_available').notNull().default(true),
  deliveryAvailable: boolean('delivery_available').notNull().default(true),
  expressEligible: boolean('express_eligible').notNull().default(true),
  codEligible: boolean('cod_eligible').notNull().default(true),
  estimatedDaysBase: integer('estimated_days_base').notNull().default(2),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const pricingRules = pgTable('pricing_rules', {
  id: serial('id').primaryKey(),
  vehicleCategory: text('vehicle_category').notNull().unique(),
  baseFareInr: integer('base_fare_inr').notNull(),
  perKmInr: integer('per_km_inr').notNull(),
  perKgInr: integer('per_kg_inr').notNull(),
  expressMultiplier: doublePrecision('express_multiplier').notNull().default(1.35),
  gstPercent: integer('gst_percent').notNull().default(18),
  insurancePercent: doublePrecision('insurance_percent').notNull().default(1.5),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const shipments = pgTable('shipments', {
  id: serial('id').primaryKey(),
  trackingId: text('tracking_id').notNull().unique(),
  customerUid: text('customer_uid').references(() => users.uid, {
    onDelete: 'set null',
  }),
  customerEmail: text('customer_email').notNull(),
  serviceSlug: text('service_slug').notNull(),
  shipmentType: text('shipment_type').notNull(),
  vehicleCategory: text('vehicle_category').notNull(),
  deliverySpeed: text('delivery_speed').notNull(), // 'standard' | 'express' | 'same_day'
  pickupCity: text('pickup_city').notNull(),
  pickupState: text('pickup_state').notNull(),
  pickupPincode: text('pickup_pincode').notNull(),
  pickupAddress: text('pickup_address').notNull(),
  pickupLat: doublePrecision('pickup_lat'),
  pickupLng: doublePrecision('pickup_lng'),
  deliveryCity: text('delivery_city').notNull(),
  deliveryState: text('delivery_state').notNull(),
  deliveryPincode: text('delivery_pincode').notNull(),
  deliveryAddress: text('delivery_address').notNull(),
  deliveryLat: doublePrecision('delivery_lat'),
  deliveryLng: doublePrecision('delivery_lng'),
  senderName: text('sender_name').notNull(),
  senderPhone: text('sender_phone').notNull(),
  receiverName: text('receiver_name').notNull(),
  receiverPhone: text('receiver_phone').notNull(),
  weightKg: doublePrecision('weight_kg').notNull(),
  lengthCm: doublePrecision('length_cm').notNull(),
  widthCm: doublePrecision('width_cm').notNull(),
  heightCm: doublePrecision('height_cm').notNull(),
  volumetricWeightKg: doublePrecision('volumetric_weight_kg').notNull(),
  distanceKm: integer('distance_km').notNull(),
  pickupDate: text('pickup_date').notNull(),
  estimatedDeliveryDate: text('estimated_delivery_date').notNull(),
  insuranceSelected: boolean('insurance_selected').notNull().default(false),
  codSelected: boolean('cod_selected').notNull().default(false),
  documentName: text('document_name'),
  baseChargeInr: integer('base_charge_inr').notNull(),
  distanceChargeInr: integer('distance_charge_inr').notNull(),
  weightChargeInr: integer('weight_charge_inr').notNull(),
  addonsChargeInr: integer('addons_charge_inr').notNull(),
  gstInr: integer('gst_inr').notNull(),
  totalAmountInr: integer('total_amount_inr').notNull(),
  status: text('status').notNull().default('order_booked'),
  paymentStatus: text('payment_status').notNull().default('pending'),
  assignedDriverId: integer('assigned_driver_id').references(() => drivers.id, {
    onDelete: 'set null',
  }),
  assignedVehicleId: integer('assigned_vehicle_id').references(() => vehicles.id, {
    onDelete: 'set null',
  }),
  driverAcceptStatus: text('driver_accept_status').notNull().default('unassigned'),
  podDocumentName: text('pod_document_name'),
  cancellationReason: text('cancellation_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const shipmentEvents = pgTable('shipment_events', {
  id: serial('id').primaryKey(),
  shipmentId: integer('shipment_id')
    .notNull()
    .references(() => shipments.id, { onDelete: 'cascade' }),
  status: text('status').notNull(),
  locationLabel: text('location_label').notNull(),
  remarks: text('remarks').notNull(),
  lat: doublePrecision('lat'),
  lng: doublePrecision('lng'),
  actorUid: text('actor_uid'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  shipmentId: integer('shipment_id')
    .notNull()
    .references(() => shipments.id, { onDelete: 'cascade' }),
  trackingId: text('tracking_id').notNull(),
  customerUid: text('customer_uid'),
  amountInr: integer('amount_inr').notNull(),
  method: text('method').notNull(),
  gatewayOrderId: text('gateway_order_id'),
  gatewayPaymentId: text('gateway_payment_id'),
  gatewaySignature: text('gateway_signature'),
  status: text('status').notNull().default('created'),
  invoiceNumber: text('invoice_number').notNull().unique(),
  refundAmountInr: integer('refund_amount_inr').notNull().default(0),
  refundReason: text('refund_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  ticketNumber: text('ticket_number').notNull().unique(),
  userUid: text('user_uid'),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  category: text('category').notNull(),
  trackingId: text('tracking_id'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('open'),
  adminReply: text('admin_reply'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const partnerApplications = pgTable('partner_applications', {
  id: serial('id').primaryKey(),
  companyName: text('company_name').notNull(),
  contactName: text('contact_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  partnershipType: text('partnership_type').notNull(),
  monthlyVolume: text('monthly_volume').notNull(),
  notes: text('notes'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .references(() => users.uid, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  trackingId: text('tracking_id'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorUid: text('actor_uid').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  metadata: text('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  savedAddresses: many(savedAddresses),
  driverProfile: one(drivers, {
    fields: [users.uid],
    references: [drivers.userUid],
  }),
  shipments: many(shipments),
  notifications: many(notifications),
}));

export const shipmentsRelations = relations(shipments, ({ many, one }) => ({
  events: many(shipmentEvents),
  payments: many(payments),
  assignedDriver: one(drivers, {
    fields: [shipments.assignedDriverId],
    references: [drivers.id],
  }),
  assignedVehicle: one(vehicles, {
    fields: [shipments.assignedVehicleId],
    references: [vehicles.id],
  }),
}));

export const shipmentEventsRelations = relations(shipmentEvents, ({ one }) => ({
  shipment: one(shipments, {
    fields: [shipmentEvents.shipmentId],
    references: [shipments.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  shipment: one(shipments, {
    fields: [payments.shipmentId],
    references: [shipments.id],
  }),
}));
