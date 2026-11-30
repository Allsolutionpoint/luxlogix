'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  Info,
  Loader2,
  MapPin,
  Package,
  Scale,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { useToast } from '@/src/components/ToastProvider.tsx';
import {
  INDIAN_STATES_AND_UTS,
  LOGISTICS_SERVICES,
  VEHICLE_CATEGORIES,
} from '@/src/lib/constants.ts';
import type { QuoteBreakdown } from '@/src/lib/pricing.ts';

interface BookedShipment {
  id: number;
  trackingId: string;
  pickupCity: string;
  deliveryCity: string;
  vehicleCategory: string;
  totalAmountInr: number;
  estimatedDeliveryDate: string;
  paymentStatus: string;
  codSelected: boolean;
}

interface PinStatus {
  loading: boolean;
  checkedPin: string;
  serviceable: boolean | null;
  city?: string;
  state?: string;
  hubName?: string;
  expressEligible?: boolean;
  codEligible?: boolean;
  message?: string;
}

interface SavedAddress {
  id: number;
  label: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

const SUGGESTED_HUB_CITIES = [
  { city: 'New Delhi', state: 'Delhi', pin: '110001' },
  { city: 'Mumbai', state: 'Maharashtra', pin: '400001' },
  { city: 'Bengaluru', state: 'Karnataka', pin: '560001' },
  { city: 'Hyderabad', state: 'Telangana', pin: '500001' },
  { city: 'Chennai', state: 'Tamil Nadu', pin: '600001' },
  { city: 'Kolkata', state: 'West Bengal', pin: '700001' },
  { city: 'Ahmedabad', state: 'Gujarat', pin: '380001' },
  { city: 'Pune', state: 'Maharashtra', pin: '411001' },
  { city: 'Jaipur', state: 'Rajasthan', pin: '302001' },
  { city: 'Lucknow', state: 'Uttar Pradesh', pin: '226001' },
];

const WIZARD_STEPS = [
  { id: 1, label: 'Pickup', icon: MapPin },
  { id: 2, label: 'Delivery', icon: MapPin },
  { id: 3, label: 'Goods Type', icon: Package },
  { id: 4, label: 'Weight & Size', icon: Scale },
  { id: 5, label: 'Vehicle', icon: Truck },
  { id: 6, label: 'Pickup Date', icon: Calendar },
  { id: 7, label: 'Contacts', icon: UserCheck },
  { id: 8, label: 'Estimate & Book', icon: CreditCard },
] as const;

function getFutureDateIso(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function BookShipmentContent() {
  const searchParams = useSearchParams();
  const { user, authFetch } = useAuth();
  const { showToast } = useToast();

  const initialMode = searchParams.get('mode') === 'load' ? 'load' : 'truck';
  const initialServiceSlug =
    searchParams.get('service') ||
    (initialMode === 'load' ? 'part-truck-load' : LOGISTICS_SERVICES[0].slug);
  const matchedService =
    LOGISTICS_SERVICES.find((s) => s.slug === initialServiceSlug) || LOGISTICS_SERVICES[0];

  const [step, setStep] = useState(1);
  const [bookingMode, setBookingMode] = useState<'truck' | 'load'>(initialMode);
  const [serviceSlug, setServiceSlug] = useState(matchedService.slug);
  const [shipmentType, setShipmentType] = useState(
    searchParams.get('shipmentType') || matchedService.title
  );
  const [vehicleCategory, setVehicleCategory] = useState(
    searchParams.get('vehicleCategory') || 'Tata Ace'
  );
  const [deliverySpeed, setDeliverySpeed] = useState<'standard' | 'express' | 'same_day'>(
    (searchParams.get('deliverySpeed') as 'standard' | 'express' | 'same_day') || 'standard'
  );

  const [pickupCity, setPickupCity] = useState(searchParams.get('pickupCity') || 'New Delhi');
  const [pickupState, setPickupState] = useState(searchParams.get('pickupState') || 'Delhi');
  const [pickupPincode, setPickupPincode] = useState(searchParams.get('pickupPincode') || '110001');
  const [pickupAddress, setPickupAddress] = useState(searchParams.get('pickupAddress') || '');

  const [deliveryCity, setDeliveryCity] = useState(searchParams.get('deliveryCity') || 'Mumbai');
  const [deliveryState, setDeliveryState] = useState(
    searchParams.get('deliveryState') || 'Maharashtra'
  );
  const [deliveryPincode, setDeliveryPincode] = useState(
    searchParams.get('deliveryPincode') || '400001'
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    searchParams.get('deliveryAddress') || ''
  );

  const [weightKg, setWeightKg] = useState(searchParams.get('weightKg') || '120');
  const [lengthCm, setLengthCm] = useState(searchParams.get('lengthCm') || '80');
  const [widthCm, setWidthCm] = useState(searchParams.get('widthCm') || '60');
  const [heightCm, setHeightCm] = useState(searchParams.get('heightCm') || '60');
  const [pickupDate, setPickupDate] = useState(
    () => searchParams.get('pickupDate') || getFutureDateIso(1)
  );

  const [insuranceSelected, setInsuranceSelected] = useState(false);
  const [codSelected, setCodSelected] = useState(false);
  const [documentName, setDocumentName] = useState('');

  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  const [pickupPinStatus, setPickupPinStatus] = useState<PinStatus>({
    loading: false,
    checkedPin: '',
    serviceable: null,
  });
  const [deliveryPinStatus, setDeliveryPinStatus] = useState<PinStatus>({
    loading: false,
    checkedPin: '',
    serviceable: null,
  });

  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quote, setQuote] = useState<QuoteBreakdown | null>(null);
  const [quoteMeta, setQuoteMeta] = useState<{
    distanceSource: string;
    estimatedTransitDays: number;
    pickupServiceable: boolean | null;
    deliveryServiceable: boolean | null;
  } | null>(null);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState<BookedShipment | null>(null);

  // Payment step state
  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'netbanking' | 'wallet' | 'cod'>('upi');
  const [payLoading, setPayLoading] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<{
    invoiceNumber: string;
    mode: string;
    amountInr: number;
  } | null>(null);

  // Live volumetric & chargeable preview
  const weightMetrics = useMemo(() => {
    const actual = Math.max(0.5, Number(weightKg) || 0);
    const l = Math.max(1, Number(lengthCm) || 0);
    const w = Math.max(1, Number(widthCm) || 0);
    const h = Math.max(1, Number(heightCm) || 0);
    const volumetric = Math.round(((l * w * h) / 5000) * 10) / 10;
    const chargeable = Math.max(actual, volumetric);
    return { actual, volumetric, chargeable };
  }, [weightKg, lengthCm, widthCm, heightCm]);

  const verifyPincode = useCallback(
    async (pin: string, target: 'pickup' | 'delivery') => {
      if (!/^\d{6}$/.test(pin)) return;
      const setter = target === 'pickup' ? setPickupPinStatus : setDeliveryPinStatus;
      setter({ loading: true, checkedPin: pin, serviceable: null });
      try {
        const res = await fetch(`/api/serviceability?pincode=${encodeURIComponent(pin)}`);
        const data = await res.json();
        if (res.ok && data.serviceable && data.area) {
          setter({
            loading: false,
            checkedPin: pin,
            serviceable: true,
            city: data.area.city,
            state: data.area.state,
            hubName: data.area.hubName,
            expressEligible: data.area.expressEligible,
            codEligible: data.area.codEligible,
          });
          if (target === 'pickup') {
            setPickupCity(data.area.city);
            if (INDIAN_STATES_AND_UTS.includes(data.area.state)) {
              setPickupState(data.area.state);
            }
          } else {
            setDeliveryCity(data.area.city);
            if (INDIAN_STATES_AND_UTS.includes(data.area.state)) {
              setDeliveryState(data.area.state);
            }
          }
        } else {
          setter({
            loading: false,
            checkedPin: pin,
            serviceable: false,
            message:
              data.message || 'PIN code is outside pre-configured instant hubs; manual dispatch check applies.',
          });
        }
      } catch {
        setter({
          loading: false,
          checkedPin: pin,
          serviceable: null,
          message: 'Unable to validate PIN right now.',
        });
      }
    },
    []
  );

  // Pre-validate initial PINs cleanly
  useEffect(() => {
    void Promise.resolve().then(() => {
      if (/^\d{6}$/.test(pickupPincode)) void verifyPincode(pickupPincode, 'pickup');
      if (/^\d{6}$/.test(deliveryPincode)) void verifyPincode(deliveryPincode, 'delivery');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load user contact defaults and saved addresses
  useEffect(() => {
    if (!user) return;
    let active = true;
    void Promise.resolve().then(async () => {
      setSenderName((prev) => prev || user.name || '');
      setCustomerEmail((prev) => prev || user.email || '');
      setSenderPhone((prev) => prev || user.phone || '');
      try {
        const res = await authFetch('/api/customer');
        if (res.ok && active) {
          const json = await res.json();
          setSavedAddresses(json.savedAddresses || []);
        }
      } catch {
        // Optional helper
      }
    });
    return () => {
      active = false;
    };
  }, [user, authFetch]);

  const calculateTransparentQuote = useCallback(async () => {
    setError('');
    setQuoteLoading(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickupCity,
          pickupPincode: /^\d{6}$/.test(pickupPincode) ? pickupPincode : undefined,
          deliveryCity,
          deliveryPincode: /^\d{6}$/.test(deliveryPincode) ? deliveryPincode : undefined,
          vehicleCategory,
          weightKg: Number(weightKg) || 1,
          lengthCm: Number(lengthCm) || 10,
          widthCm: Number(widthCm) || 10,
          heightCm: Number(heightCm) || 10,
          deliverySpeed,
          insuranceSelected,
          codSelected,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not compute freight quote.');
      } else {
        setQuote(data.quote);
        setQuoteMeta({
          distanceSource: data.distanceSource,
          estimatedTransitDays: data.estimatedTransitDays,
          pickupServiceable: data.serviceability?.pickupServiceable ?? null,
          deliveryServiceable: data.serviceability?.deliveryServiceable ?? null,
        });
      }
    } catch {
      setError('Network error calculating quote.');
    } finally {
      setQuoteLoading(false);
    }
  }, [
    pickupCity,
    pickupPincode,
    deliveryCity,
    deliveryPincode,
    vehicleCategory,
    weightKg,
    lengthCm,
    widthCm,
    heightCm,
    deliverySpeed,
    insuranceSelected,
    codSelected,
  ]);

  // Automatically fetch live transparent estimate when arriving on Step 8
  useEffect(() => {
    if (step === 8 && !booked) {
      void Promise.resolve().then(() => calculateTransparentQuote());
    }
  }, [step, booked, calculateTransparentQuote]);

  function validateStep(targetStep: number): string | null {
    if (targetStep === 1) {
      if (!/^\d{6}$/.test(pickupPincode)) return 'Please enter a valid 6-digit Pickup PIN code.';
      if (!pickupCity.trim()) return 'Please enter the Pickup City.';
      if (pickupAddress.trim().length < 6) {
        return 'Please enter a complete Pickup Address (building, street, or dock).';
      }
    }
    if (targetStep === 2) {
      if (!/^\d{6}$/.test(deliveryPincode)) return 'Please enter a valid 6-digit Delivery PIN code.';
      if (!deliveryCity.trim()) return 'Please enter the Delivery City.';
      if (deliveryAddress.trim().length < 6) {
        return 'Please enter a complete Delivery Address (warehouse, floor, or landmark).';
      }
    }
    if (targetStep === 3) {
      if (!serviceSlug) return 'Please choose a service or goods category.';
    }
    if (targetStep === 4) {
      if (Number(weightKg) <= 0 || Number(lengthCm) <= 0 || Number(widthCm) <= 0 || Number(heightCm) <= 0) {
        return 'Weight and dimensions must all be positive numbers.';
      }
    }
    if (targetStep === 5) {
      if (!vehicleCategory) return 'Please select a vehicle type.';
    }
    if (targetStep === 6) {
      if (!pickupDate) return 'Please select a preferred pickup date.';
    }
    if (targetStep === 7) {
      if (!senderName.trim() || !senderPhone.trim()) return 'Sender name and mobile number are required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
        return 'Please enter a valid email address for booking & GST invoice.';
      }
      if (!receiverName.trim() || !receiverPhone.trim()) {
        return 'Receiver name and mobile number are required.';
      }
    }
    return null;
  }

  function handleNextStep() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      showToast({ kind: 'error', title: 'Check this step', description: err });
      return;
    }
    setError('');
    setStep((s) => Math.min(8, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePrevStep() {
    setError('');
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function jumpToStep(target: number) {
    if (target <= step) {
      setError('');
      setStep(target);
      return;
    }
    // Validate intermediate steps before jumping forward
    for (let i = step; i < target; i += 1) {
      const err = validateStep(i);
      if (err) {
        setError(err);
        showToast({ kind: 'error', title: `Complete Step ${i}`, description: err });
        setStep(i);
        return;
      }
    }
    setError('');
    setStep(target);
  }

  async function handleConfirmBooking() {
    for (let i = 1; i <= 7; i += 1) {
      const err = validateStep(i);
      if (err) {
        setStep(i);
        setError(err);
        return;
      }
    }

    setError('');
    setBookingLoading(true);
    try {
      const res = await authFetch('/api/shipments', {
        method: 'POST',
        body: JSON.stringify({
          serviceSlug,
          shipmentType,
          vehicleCategory,
          deliverySpeed,
          pickupCity,
          pickupState,
          pickupPincode,
          pickupAddress,
          deliveryCity,
          deliveryState,
          deliveryPincode,
          deliveryAddress,
          senderName,
          senderPhone,
          customerEmail,
          receiverName,
          receiverPhone,
          weightKg: Number(weightKg),
          lengthCm: Number(lengthCm),
          widthCm: Number(widthCm),
          heightCm: Number(heightCm),
          pickupDate,
          insuranceSelected,
          codSelected,
          documentName: documentName || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Booking failed. Please verify all inputs.');
        showToast({ kind: 'error', title: 'Booking Failed', description: data.error || 'Please check details.' });
      } else {
        setBooked(data.shipment);
        setQuote(data.quote);
        if (data.shipment.codSelected) {
          setPayMethod('cod');
        }
        showToast({
          kind: 'success',
          title: 'Shipment Confirmed',
          description: `Tracking ID ${data.shipment.trackingId} generated.`,
        });
      }
    } catch {
      setError('Network error submitting booking.');
    } finally {
      setBookingLoading(false);
    }
  }

  async function handlePaymentSubmit() {
    if (!booked) return;
    setError('');
    setPayLoading(true);
    try {
      const orderRes = await authFetch('/api/payments/razorpay', {
        method: 'POST',
        body: JSON.stringify({
          action: 'create_order',
          trackingId: booked.trackingId,
          method: payMethod,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || 'Could not initiate payment.');
        setPayLoading(false);
        return;
      }

      if (orderData.mode === 'cod') {
        setPaymentReceipt({
          invoiceNumber: orderData.invoiceNumber,
          mode: 'Cash on Delivery Scheduled',
          amountInr: orderData.amountInr,
        });
        showToast({ kind: 'success', title: 'COD Order Scheduled', description: `Invoice ${orderData.invoiceNumber}` });
        setPayLoading(false);
        return;
      }

      if (orderData.mode === 'razorpay_live') {
        await new Promise<void>((resolve, reject) => {
          if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
            resolve();
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Razorpay Checkout'));
          document.body.appendChild(script);
        });

        const RazorpayCtor = (
          window as unknown as {
            Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
          }
        ).Razorpay;
        const rzp = new RazorpayCtor({
          key: orderData.keyId,
          amount: orderData.amountPaise,
          currency: orderData.currency,
          name: 'LuxLogix Transport',
          description: `Shipment ${booked.trackingId}`,
          order_id: orderData.orderId,
          prefill: { name: senderName, email: customerEmail, contact: senderPhone },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await authFetch('/api/payments/razorpay', {
              method: 'POST',
              body: JSON.stringify({
                action: 'verify_payment',
                trackingId: booked.trackingId,
                method: payMethod,
                ...response,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.verified) {
              setPaymentReceipt({
                invoiceNumber: verifyData.invoiceNumber,
                mode: 'Razorpay Verified',
                amountInr: verifyData.amountInr,
              });
              showToast({ kind: 'success', title: 'Payment Verified', description: `Invoice ${verifyData.invoiceNumber}` });
            } else {
              setError(verifyData.error || 'Payment verification failed.');
            }
            setPayLoading(false);
          },
        });
        rzp.open();
        return;
      }

      const verifyRes = await authFetch('/api/payments/razorpay', {
        method: 'POST',
        body: JSON.stringify({
          action: 'verify_payment',
          trackingId: booked.trackingId,
          method: payMethod,
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
          demoModeConfirm: true,
        }),
      });
      const verifyData = await verifyRes.json();
      if (verifyRes.ok && verifyData.verified) {
        setPaymentReceipt({
          invoiceNumber: verifyData.invoiceNumber,
          mode: 'Demo Mode Payment (Razorpay Keys Unset)',
          amountInr: verifyData.amountInr,
        });
        showToast({ kind: 'success', title: 'Invoice Generated', description: verifyData.invoiceNumber });
      } else {
        setError(verifyData.error || 'Demo payment verification failed.');
      }
    } catch {
      setError('Payment initiation failed.');
    } finally {
      setPayLoading(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-[12px] font-medium text-[#017A2B] tracking-[0.01em]">Step-by-Step Shipment Booking</p>
            <h1 className="text-[28px] sm:text-[34px] lg:text-[40px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1F3D] mt-1.5">
              {bookingMode === 'truck' ? 'Book a Truck Across India' : 'Post & Book a Commercial Load'}
            </h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-600 leading-[1.6] mt-1.5">
              Complete the 8 quick steps below to validate PIN codes, review transparent GST pricing, and receive your Tracking ID.
            </p>
          </div>
          {!user && (
            <Link
              href="/customer/login"
              className="text-[14px] font-semibold text-[#0F1F3D] underline underline-offset-4 hover:text-[#017A2B] whitespace-nowrap"
            >
              Sign in for Saved Addresses →
            </Link>
          )}
        </div>

        {/* City Datalist for Location Suggestions */}
        <datalist id="india-hub-cities">
          {SUGGESTED_HUB_CITIES.map((c) => (
            <option key={c.city} value={c.city} />
          ))}
        </datalist>

        {booked ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-emerald-700">Booking Confirmed</p>
                  <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-0.5">
                    Tracking ID: <span className="tabular-nums">{booked.trackingId}</span>
                  </h2>
                  <p className="text-[15px] font-normal text-slate-600 mt-1">
                    {booked.pickupCity} → {booked.deliveryCity} · {booked.vehicleCategory} · Est. Delivery:{' '}
                    <span className="font-medium tabular-nums text-[#0F1F3D]">{booked.estimatedDeliveryDate}</span>
                  </p>
                </div>
              </div>

              {paymentReceipt ? (
                <div className="border border-emerald-200 bg-emerald-50 rounded-xl p-5 space-y-2">
                  <p className="text-[15px] font-semibold text-[#0F1F3D]">Payment &amp; Tax Invoice Generated</p>
                  <p className="text-[13px] font-medium text-emerald-800 tabular-nums">
                    Invoice No: {paymentReceipt.invoiceNumber} · Amount: ₹{paymentReceipt.amountInr.toLocaleString('en-IN')} · Mode: {paymentReceipt.mode}
                  </p>
                  <div className="pt-3 flex flex-wrap gap-3">
                    <Link
                      href={`/track?id=${booked.trackingId}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-[14px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl"
                    >
                      Track Order Progress
                    </Link>
                    <Link
                      href="/customer/dashboard"
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-[14px] font-semibold text-[#0F1F3D] bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
                    >
                      Open Customer Dashboard
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[18px] font-semibold text-[#0F1F3D] inline-flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#01A039]" />
                      Complete Payment
                    </h3>
                    <span className="font-heading text-[20px] font-bold text-[#0F1F3D] tabular-nums">
                      ₹{booked.totalAmountInr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'upi', label: 'UPI' },
                      { id: 'card', label: 'Credit / Debit' },
                      { id: 'netbanking', label: 'Net Banking' },
                      { id: 'wallet', label: 'Wallets' },
                      ...(booked.codSelected ? [{ id: 'cod', label: 'Cash on Delivery' }] : []),
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPayMethod(m.id as typeof payMethod)}
                        className={`px-3 py-2.5 min-h-[42px] text-[13px] font-semibold rounded-xl border transition-colors ${
                          payMethod === m.id
                            ? 'border-[#01A039] bg-[#F1FAF4] text-[#017A2B]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {error && (
                    <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>
                  )}

                  <button
                    type="button"
                    disabled={payLoading}
                    onClick={handlePaymentSubmit}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
                  >
                    {payLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                    {payMethod === 'cod'
                      ? 'Confirm Cash on Delivery Order'
                      : `Pay ₹${booked.totalAmountInr.toLocaleString('en-IN')} Securely`}
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-[18px] font-semibold text-[#0F1F3D]">Booked Tariff Summary</h3>
              {quote && (
                <dl className="space-y-2 text-[14px]">
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Base Vehicle Fare</dt>
                    <dd className="font-medium tabular-nums">₹{quote.baseChargeInr.toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Distance ({quote.distanceKm} km)</dt>
                    <dd className="font-medium tabular-nums">₹{quote.distanceChargeInr.toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Weight ({quote.chargeableWeightKg} kg)</dt>
                    <dd className="font-medium tabular-nums">₹{quote.weightChargeInr.toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Speed / Add-ons</dt>
                    <dd className="font-medium tabular-nums">₹{quote.addonsChargeInr.toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">GST (18%)</dt>
                    <dd className="font-medium tabular-nums">₹{quote.gstInr.toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-slate-200 font-semibold text-[16px] text-[#0F1F3D]">
                    <dt>Total Payable</dt>
                    <dd className="tabular-nums text-[#017A2B]">
                      ₹{quote.totalAmountInr.toLocaleString('en-IN')}
                    </dd>
                  </div>
                </dl>
              )}
              <Link
                href={`/track?id=${booked.trackingId}`}
                className="block w-full text-center px-4 py-3 text-[14px] font-semibold text-[#0F1F3D] bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Open Shipment Tracking Page
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {/* Step Progress Indicator */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between text-[12px] font-medium">
                <span className="font-semibold text-[#0F1F3D]">
                  Step {step} of {WIZARD_STEPS.length}: {WIZARD_STEPS[step - 1].label}
                </span>
                <span className="text-slate-500 tabular-nums">
                  {Math.round((step / WIZARD_STEPS.length) * 100)}% Complete
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#01A039] transition-all duration-200"
                  style={{ width: `${(step / WIZARD_STEPS.length) * 100}%` }}
                />
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1">
                {WIZARD_STEPS.map((s) => {
                  const Icon = s.icon;
                  const active = s.id === step;
                  const done = s.id < step;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => jumpToStep(s.id)}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl text-[12px] font-medium transition-colors border ${
                        active
                          ? 'bg-[#0F1F3D] text-white border-[#0F1F3D]'
                          : done
                          ? 'bg-[#F1FAF4] text-[#017A2B] border-[#CBEAD6] hover:bg-[#E4F5EA]'
                          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 mb-1" />
                      <span className="truncate w-full text-center">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Wizard Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-6"
                >
                  {/* STEP 1: PICKUP LOCATION */}
                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 01 · Origin Details</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">Enter Pickup Location</h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Type a 6-digit Indian PIN code to verify pickup coverage automatically, or select a hub city.
                        </p>
                      </div>

                      {savedAddresses.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[12px] font-medium text-slate-700">Use Saved Pickup Address:</p>
                          <div className="flex flex-wrap gap-2">
                            {savedAddresses.map((addr) => (
                              <button
                                key={addr.id}
                                type="button"
                                onClick={() => {
                                  setPickupPincode(addr.pincode);
                                  setPickupCity(addr.city);
                                  if (INDIAN_STATES_AND_UTS.includes(addr.state as typeof INDIAN_STATES_AND_UTS[number])) {
                                    setPickupState(addr.state);
                                  }
                                  setPickupAddress(addr.addressLine);
                                  setSenderName((prev) => prev || addr.contactName);
                                  setSenderPhone((prev) => prev || addr.contactPhone);
                                  void verifyPincode(addr.pincode, 'pickup');
                                }}
                                className="px-3 py-1.5 text-[12px] font-medium rounded-lg border border-slate-200 bg-slate-50 hover:border-[#01A039] hover:bg-[#F1FAF4] text-[#0F1F3D]"
                              >
                                {addr.label} ({addr.city} · {addr.pincode})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-[12px] font-medium text-slate-500">Quick Hubs:</span>
                        {SUGGESTED_HUB_CITIES.slice(0, 5).map((hub) => (
                          <button
                            key={hub.pin}
                            type="button"
                            onClick={() => {
                              setPickupPincode(hub.pin);
                              setPickupCity(hub.city);
                              setPickupState(hub.state);
                              void verifyPincode(hub.pin, 'pickup');
                            }}
                            className="px-2.5 py-1 text-[12px] font-medium rounded-lg border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4] text-[#0F1F3D] bg-white"
                          >
                            {hub.city} ({hub.pin})
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Pickup PIN Code *
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            inputMode="numeric"
                            value={pickupPincode}
                            onChange={(e) => {
                              const next = e.target.value.replace(/\D/g, '').slice(0, 6);
                              setPickupPincode(next);
                              if (next.length === 6) {
                                void verifyPincode(next, 'pickup');
                              }
                            }}
                            placeholder="e.g. 110001"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Pickup City *
                          </label>
                          <input
                            type="text"
                            list="india-hub-cities"
                            value={pickupCity}
                            onChange={(e) => setPickupCity(e.target.value)}
                            placeholder="Enter city name"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Pickup State / UT *
                          </label>
                          <select
                            value={pickupState}
                            onChange={(e) => setPickupState(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-[#01A039]"
                          >
                            {INDIAN_STATES_AND_UTS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {pickupPinStatus.loading && (
                        <p className="text-[12px] font-medium text-slate-500 inline-flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Validating PIN coverage...
                        </p>
                      )}
                      {!pickupPinStatus.loading && pickupPinStatus.serviceable === true && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[13px] font-normal text-emerald-900 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                          <span>
                            Pickup active at <strong>{pickupPinStatus.city}</strong> · Dispatch Hub:{' '}
                            {pickupPinStatus.hubName}
                          </span>
                        </div>
                      )}
                      {!pickupPinStatus.loading && pickupPinStatus.serviceable === false && (
                        <div className="p-3 rounded-xl bg-slate-100 border border-slate-300 text-[13px] font-normal text-slate-800 flex items-center gap-2">
                          <Info className="w-4 h-4 shrink-0 text-slate-600" />
                          <span>{pickupPinStatus.message}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1">
                          Complete Pickup Address *
                        </label>
                        <textarea
                          rows={3}
                          value={pickupAddress}
                          onChange={(e) => setPickupAddress(e.target.value)}
                          placeholder="Building No., Street / Industrial Area, Loading Dock, Landmark"
                          className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                        />
                        <p className="text-[12px] font-normal text-slate-500 mt-1.5">
                          Include floor or warehouse gate number so our driver locates your pickup smoothly.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: DELIVERY LOCATION */}
                  {step === 2 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 02 · Destination Details</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">Enter Delivery Location</h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Enter the destination 6-digit PIN code to verify delivery coverage, Express speed, and COD eligibility.
                        </p>
                      </div>

                      {savedAddresses.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[12px] font-medium text-slate-700">Use Saved Delivery Address:</p>
                          <div className="flex flex-wrap gap-2">
                            {savedAddresses.map((addr) => (
                              <button
                                key={addr.id}
                                type="button"
                                onClick={() => {
                                  setDeliveryPincode(addr.pincode);
                                  setDeliveryCity(addr.city);
                                  if (INDIAN_STATES_AND_UTS.includes(addr.state as typeof INDIAN_STATES_AND_UTS[number])) {
                                    setDeliveryState(addr.state);
                                  }
                                  setDeliveryAddress(addr.addressLine);
                                  setReceiverName((prev) => prev || addr.contactName);
                                  setReceiverPhone((prev) => prev || addr.contactPhone);
                                  void verifyPincode(addr.pincode, 'delivery');
                                }}
                                className="px-3 py-1.5 text-[12px] font-medium rounded-lg border border-slate-200 bg-slate-50 hover:border-[#01A039] hover:bg-[#F1FAF4] text-[#0F1F3D]"
                              >
                                {addr.label} ({addr.city} · {addr.pincode})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-[12px] font-medium text-slate-500">Quick Hubs:</span>
                        {SUGGESTED_HUB_CITIES.slice(1, 6).map((hub) => (
                          <button
                            key={hub.pin}
                            type="button"
                            onClick={() => {
                              setDeliveryPincode(hub.pin);
                              setDeliveryCity(hub.city);
                              setDeliveryState(hub.state);
                              void verifyPincode(hub.pin, 'delivery');
                            }}
                            className="px-2.5 py-1 text-[12px] font-medium rounded-lg border border-slate-200 hover:border-[#01A039] hover:bg-[#F1FAF4] text-[#0F1F3D] bg-white"
                          >
                            {hub.city} ({hub.pin})
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Delivery PIN Code *
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            inputMode="numeric"
                            value={deliveryPincode}
                            onChange={(e) => {
                              const next = e.target.value.replace(/\D/g, '').slice(0, 6);
                              setDeliveryPincode(next);
                              if (next.length === 6) {
                                void verifyPincode(next, 'delivery');
                              }
                            }}
                            placeholder="e.g. 400001"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Delivery City *
                          </label>
                          <input
                            type="text"
                            list="india-hub-cities"
                            value={deliveryCity}
                            onChange={(e) => setDeliveryCity(e.target.value)}
                            placeholder="Enter destination city"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Delivery State / UT *
                          </label>
                          <select
                            value={deliveryState}
                            onChange={(e) => setDeliveryState(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-[#01A039]"
                          >
                            {INDIAN_STATES_AND_UTS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {deliveryPinStatus.loading && (
                        <p className="text-[12px] font-medium text-slate-500 inline-flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking destination hub...
                        </p>
                      )}
                      {!deliveryPinStatus.loading && deliveryPinStatus.serviceable === true && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[13px] font-normal text-emerald-900 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                          <span>
                            Delivery active at <strong>{deliveryPinStatus.city}</strong> · Hub:{' '}
                            {deliveryPinStatus.hubName} · Express:{' '}
                            {deliveryPinStatus.expressEligible ? 'Yes' : 'Standard'} · COD:{' '}
                            {deliveryPinStatus.codEligible ? 'Eligible' : 'Prepaid Only'}
                          </span>
                        </div>
                      )}
                      {!deliveryPinStatus.loading && deliveryPinStatus.serviceable === false && (
                        <div className="p-3 rounded-xl bg-slate-100 border border-slate-300 text-[13px] font-normal text-slate-800 flex items-center gap-2">
                          <Info className="w-4 h-4 shrink-0 text-slate-600" />
                          <span>{deliveryPinStatus.message}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1">
                          Complete Delivery Address *
                        </label>
                        <textarea
                          rows={3}
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Receiver Shop / Warehouse / Apartment, Floor, Landmark"
                          className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 3: GOODS TYPE & SPEED */}
                  {step === 3 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 03 · Cargo &amp; Service Type</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">Select Goods &amp; Service Type</h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Choose whether you want a dedicated truck, part-load shared space, or parcel delivery.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setBookingMode('truck');
                            if (serviceSlug === 'part-truck-load') {
                              const ftl = LOGISTICS_SERVICES[0];
                              setServiceSlug(ftl.slug);
                              setShipmentType(ftl.title);
                            }
                          }}
                          className={`p-4 rounded-xl border text-left transition-colors ${
                            bookingMode === 'truck'
                              ? 'border-[#01A039] bg-[#F1FAF4]/70'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-[15px] font-semibold text-[#0F1F3D]">Book a Dedicated Truck</p>
                          <p className="text-[12px] font-normal text-slate-600 mt-0.5">
                            Direct origin-to-destination commercial vehicle
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBookingMode('load');
                            const ptl = LOGISTICS_SERVICES.find((s) => s.slug === 'part-truck-load');
                            if (ptl) {
                              setServiceSlug(ptl.slug);
                              setShipmentType(ptl.title);
                            }
                          }}
                          className={`p-4 rounded-xl border text-left transition-colors ${
                            bookingMode === 'load'
                              ? 'border-[#0F1F3D] bg-slate-50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-[15px] font-semibold text-[#0F1F3D]">Book a Load / Parcel</p>
                          <p className="text-[12px] font-normal text-slate-600 mt-0.5">
                            Pay only for box weight &amp; pallet space
                          </p>
                        </button>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[12px] font-medium text-slate-700">
                          Service Category *
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {LOGISTICS_SERVICES.map((svc) => {
                            const selected = serviceSlug === svc.slug;
                            return (
                              <button
                                key={svc.slug}
                                type="button"
                                onClick={() => {
                                  setServiceSlug(svc.slug);
                                  setShipmentType(svc.title);
                                }}
                                className={`p-3.5 rounded-xl border text-left transition-colors ${
                                  selected
                                    ? 'border-[#01A039] bg-[#F1FAF4]/70'
                                    : 'border-slate-200 bg-white hover:border-[#CBEAD6]'
                                }`}
                              >
                                <p className="text-[14px] font-semibold text-[#0F1F3D]">{svc.title}</p>
                                <p className="text-[12px] font-normal text-slate-600 leading-[1.5] mt-1 line-clamp-2">{svc.summary}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[12px] font-medium text-slate-700">
                          Delivery Speed Preference *
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            { id: 'standard', title: 'Standard Surface', desc: 'Cost-effective scheduled transit' },
                            { id: 'express', title: 'Express Priority', desc: 'Priority dispatch & faster transit' },
                            { id: 'same_day', title: 'Same Day Metro', desc: 'Rapid intra-city & metro route' },
                          ].map((sp) => (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => setDeliverySpeed(sp.id as typeof deliverySpeed)}
                              className={`p-3.5 rounded-xl border text-left transition-colors ${
                                deliverySpeed === sp.id
                                  ? 'border-[#0F1F3D] bg-[#0F1F3D] text-white'
                                  : 'border-slate-200 bg-white text-[#0F1F3D] hover:bg-slate-50'
                              }`}
                            >
                              <p className="text-[14px] font-semibold">{sp.title}</p>
                              <p
                                className={`text-[12px] font-normal mt-0.5 ${
                                  deliverySpeed === sp.id ? 'text-slate-200' : 'text-slate-600'
                                }`}
                              >
                                {sp.desc}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: WEIGHT & DIMENSIONS */}
                  {step === 4 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 04 · Cargo Measurements</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">
                          Enter Weight and Dimensions
                        </h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Enter approximate total weight and outer box dimensions so we calculate accurate chargeable weight.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Total Weight (kg) *
                          </label>
                          <input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={weightKg}
                            onChange={(e) => setWeightKg(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Length (cm) *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={lengthCm}
                            onChange={(e) => setLengthCm(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Width (cm) *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={widthCm}
                            onChange={(e) => setWidthCm(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Height (cm) *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={heightCm}
                            onChange={(e) => setHeightCm(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[12px]">
                        <div>
                          <p className="font-medium text-slate-500">Actual Dead Weight</p>
                          <p className="text-[18px] font-semibold font-heading text-[#0F1F3D] mt-0.5 tabular-nums">
                            {weightMetrics.actual} kg
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-slate-500">Volumetric Weight ((L×W×H)/5000)</p>
                          <p className="text-[18px] font-semibold font-heading text-[#0F1F3D] mt-0.5 tabular-nums">
                            {weightMetrics.volumetric} kg
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-slate-500">Chargeable Weight</p>
                          <p className="text-[18px] font-semibold font-heading text-[#01A039] mt-0.5 tabular-nums">
                            {weightMetrics.chargeable} kg
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: VEHICLE TYPE */}
                  {step === 5 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 05 · Fleet Selection</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">Select Vehicle Type</h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Your chargeable cargo weight is{' '}
                          <span className="font-semibold text-[#0F1F3D] tabular-nums">
                            {weightMetrics.chargeable} kg
                          </span>
                          . Choose an appropriately sized vehicle below.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {VEHICLE_CATEGORIES.map((v) => {
                          const selected = vehicleCategory === v.category;
                          const overCapacity = weightMetrics.chargeable > v.capacityKg;
                          return (
                            <button
                              key={v.category}
                              type="button"
                              onClick={() => setVehicleCategory(v.category)}
                              className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between ${
                                selected
                                  ? 'border-[#01A039] bg-[#F1FAF4]/70'
                                  : 'border-slate-200 bg-white hover:border-[#CBEAD6]'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-[15px] font-semibold text-[#0F1F3D]">{v.category}</p>
                                  <span className="text-[13px] tabular-nums text-[#01A039] font-semibold">
                                    ₹{v.baseFareInr.toLocaleString('en-IN')}+
                                  </span>
                                </div>
                                <p className="text-[12px] font-medium tabular-nums text-slate-600 mt-1">
                                  Max {v.capacityKg.toLocaleString('en-IN')} kg · {v.dimensionsFt}
                                </p>
                                <p className="text-[12px] font-normal text-slate-600 leading-[1.5] mt-1.5">{v.idealFor}</p>
                              </div>
                              {overCapacity && (
                                <p className="text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded mt-2">
                                  Exceeds single-unit capacity ({v.capacityKg} kg)
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 6: PICKUP DATE & OPTIONS */}
                  {step === 6 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 06 · Dispatch Schedule</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">
                          Choose Pickup Date &amp; Protection Options
                        </h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Select your pickup date and optional transit insurance, Cash on Delivery, or e-Waybill attachment.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[12px] font-medium text-slate-700">
                          Preferred Pickup Date *
                        </label>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <input
                            type="date"
                            value={pickupDate}
                            min={getFutureDateIso(0)}
                            onChange={(e) => setPickupDate(e.target.value)}
                            className="px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                          {[
                            { label: 'Tomorrow', days: 1 },
                            { label: 'In 2 Days', days: 2 },
                            { label: 'In 3 Days', days: 3 },
                          ].map((preset) => {
                            const val = getFutureDateIso(preset.days);
                            return (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => setPickupDate(val)}
                                className={`px-3 py-2 text-[13px] font-medium rounded-xl border ${
                                  pickupDate === val
                                    ? 'border-[#0F1F3D] bg-[#0F1F3D] text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                          <input
                            type="checkbox"
                            checked={insuranceSelected}
                            onChange={(e) => setInsuranceSelected(e.target.checked)}
                            className="mt-1 rounded border-slate-300 accent-[#01A039]"
                          />
                          <div>
                            <p className="text-[14px] font-semibold text-[#0F1F3D]">Transit Cargo Insurance (+1.5%)</p>
                            <p className="text-[12px] font-normal text-slate-600 leading-[1.5] mt-0.5">
                              Recommended protection against transit loss or accidental damage.
                            </p>
                          </div>
                        </label>

                        <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                          <input
                            type="checkbox"
                            checked={codSelected}
                            onChange={(e) => setCodSelected(e.target.checked)}
                            className="mt-1 rounded border-slate-300 accent-[#01A039]"
                          />
                          <div>
                            <p className="text-[14px] font-semibold text-[#0F1F3D]">Cash on Delivery (+₹75)</p>
                            <p className="text-[12px] font-normal text-slate-600 leading-[1.5] mt-0.5">
                              Subject to destination PIN code COD eligibility.
                            </p>
                          </div>
                        </label>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[12px] font-medium text-slate-700">
                          Attach e-Waybill / Commercial Invoice (Optional PDF/Image)
                        </label>
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-[14px] font-semibold border border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer text-[#0F1F3D]">
                            <FileText className="w-4 h-4 text-[#01A039]" />
                            Upload Document
                            <input
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg"
                              className="sr-only"
                              onChange={(e) => setDocumentName(e.target.files?.[0]?.name || '')}
                            />
                          </label>
                          <span className="text-[12px] font-medium text-slate-500">
                            {documentName || 'Optional — no file attached'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 7: CONTACT DETAILS */}
                  {step === 7 && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[12px] font-medium text-[#017A2B]">Step 07 · Sender &amp; Receiver</p>
                        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">Enter Contact Details</h2>
                        <p className="text-[15px] font-normal text-slate-600 leading-[1.6] mt-1">
                          Used for pickup coordination, delivery verification, and your GST invoice.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Sender Full Name *
                          </label>
                          <input
                            type="text"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="Sender name"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Sender Mobile *
                          </label>
                          <input
                            type="tel"
                            value={senderPhone}
                            onChange={(e) => setSenderPhone(e.target.value)}
                            placeholder="10-digit mobile"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Email (for GST Invoice) *
                          </label>
                          <input
                            type="email"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder="you@company.com"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Receiver Full Name *
                          </label>
                          <input
                            type="text"
                            value={receiverName}
                            onChange={(e) => setReceiverName(e.target.value)}
                            placeholder="Receiver name"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1">
                            Receiver Mobile *
                          </label>
                          <input
                            type="tel"
                            value={receiverPhone}
                            onChange={(e) => setReceiverPhone(e.target.value)}
                            placeholder="10-digit mobile"
                            className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 8: ESTIMATE & CONFIRM BOOKING */}
                  {step === 8 && (
                    <div className="space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[12px] font-medium text-[#017A2B]">Step 08 · Review &amp; Confirm</p>
                          <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1F3D] mt-1">
                            Price Estimate &amp; Confirm Booking
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => calculateTransparentQuote()}
                          disabled={quoteLoading}
                          className="text-[13px] font-semibold text-[#0F1F3D] border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-50"
                        >
                          {quoteLoading ? 'Recalculating...' : 'Refresh Estimate'}
                        </button>
                      </div>

                      {/* Review Summary */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] bg-slate-50 border border-slate-200 rounded-xl p-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#0F1F3D]">Route &amp; Schedule</span>
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              className="text-[#01A039] hover:underline font-medium"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="text-slate-700 font-normal">
                            From: {pickupCity}, {pickupState} ({pickupPincode})
                          </p>
                          <p className="text-slate-700 font-normal">
                            To: {deliveryCity}, {deliveryState} ({deliveryPincode})
                          </p>
                          <p className="text-slate-500 font-normal tabular-nums">Pickup Date: {pickupDate}</p>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#0F1F3D]">Cargo &amp; Fleet</span>
                            <button
                              type="button"
                              onClick={() => setStep(5)}
                              className="text-[#01A039] hover:underline font-medium"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="text-slate-700 font-normal">
                            Service: {shipmentType} ({deliverySpeed.replace('_', ' ')})
                          </p>
                          <p className="text-slate-700 font-normal">
                            Vehicle: {vehicleCategory} · Chargeable: {weightMetrics.chargeable} kg
                          </p>
                          <p className="text-slate-500 font-normal">
                            Contacts: {senderName} → {receiverName}
                          </p>
                        </div>
                      </div>

                      {/* Transparent Fare Breakdown or Skeleton */}
                      {quoteLoading ? (
                        <div className="space-y-3 border border-slate-200 rounded-xl p-5 animate-pulse">
                          <div className="h-4 bg-slate-200 rounded w-1/3" />
                          <div className="h-3 bg-slate-100 rounded w-full" />
                          <div className="h-3 bg-slate-100 rounded w-5/6" />
                          <div className="h-6 bg-slate-200 rounded w-1/2 mt-3" />
                        </div>
                      ) : quote ? (
                        <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="text-[18px] font-semibold text-[#0F1F3D]">Itemized Price Breakdown</h3>
                            {quoteMeta && (
                              <span className="text-[12px] font-medium text-[#01A039] tabular-nums">
                                Est. Transit: {quoteMeta.estimatedTransitDays === 0 ? 'Same Day' : `${quoteMeta.estimatedTransitDays} Day(s)`}
                              </span>
                            )}
                          </div>

                          <dl className="space-y-2 text-[14px]">
                            <div className="flex justify-between">
                              <dt className="text-slate-600">Base Vehicle Fare ({vehicleCategory})</dt>
                              <dd className="font-medium tabular-nums">₹{quote.baseChargeInr.toLocaleString('en-IN')}</dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-slate-600">Route Distance ({quote.distanceKm} km)</dt>
                              <dd className="font-medium tabular-nums">₹{quote.distanceChargeInr.toLocaleString('en-IN')}</dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-slate-600">Chargeable Weight ({quote.chargeableWeightKg} kg)</dt>
                              <dd className="font-medium tabular-nums">₹{quote.weightChargeInr.toLocaleString('en-IN')}</dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-slate-600">Speed / Insurance / COD</dt>
                              <dd className="font-medium tabular-nums">₹{quote.addonsChargeInr.toLocaleString('en-IN')}</dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-slate-600">GST (18%)</dt>
                              <dd className="font-medium tabular-nums">₹{quote.gstInr.toLocaleString('en-IN')}</dd>
                            </div>
                            <div className="flex justify-between pt-3 border-t border-slate-200 text-[18px] font-semibold text-[#0F1F3D]">
                              <dt>Total Payable (Incl. GST)</dt>
                              <dd className="font-heading font-bold tabular-nums text-[#01A039]">
                                ₹{quote.totalAmountInr.toLocaleString('en-IN')}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      ) : null}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {error && (
                <div className="mt-5 flex items-start gap-2 text-[13px] text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Stepper Footer Navigation */}
              <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] border border-slate-300 rounded-xl hover:bg-slate-50"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                ) : (
                  <div />
                )}

                {step < 8 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl transition-colors"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={bookingLoading || quoteLoading}
                    onClick={handleConfirmBooking}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] disabled:opacity-60 rounded-xl transition-colors"
                  >
                    {bookingLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Confirm Booking &amp; Generate Tracking ID
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookShipmentPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-[15px] font-normal text-slate-500">
          Loading step-by-step booking wizard...
        </div>
      }
    >
      <BookShipmentContent />
    </Suspense>
  );
}
