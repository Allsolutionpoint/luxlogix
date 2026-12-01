'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, FileText, Loader2, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { INDIAN_STATES_AND_UTS, VEHICLE_CATEGORIES } from '@/src/lib/constants.ts';
import { CustomSelect } from '@/src/components/CustomSelect.tsx';

export default function BecomeDriverPage() {
  const router = useRouter();
  const { user, authFetch, setSessionFromServer } = useAuth();

  const [fullName, setFullName] = useState(user?.name || '');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Tata Ace');
  const [vehicleRegNumber, setVehicleRegNumber] = useState('');
  const [idDocumentRef, setIdDocumentRef] = useState('');
  const [licenceDocName, setLicenceDocName] = useState('');
  const [vehicleDocName, setVehicleDocName] = useState('');
  const [profilePhotoName, setProfilePhotoName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authFetch('/api/driver', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          mobile,
          email,
          password: user ? undefined : password,
          address,
          city,
          state,
          licenceNumber,
          vehicleType,
          vehicleRegNumber,
          idDocumentRef,
          licenceDocName: licenceDocName || undefined,
          vehicleDocName: vehicleDocName || undefined,
          profilePhotoName: profilePhotoName || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit driver registration.');
      } else {
        if (data.token) {
          setSessionFromServer(
            data.token,
            { uid: data.driver.userUid, email: data.driver.email, name: data.driver.fullName, role: 'driver' },
            data.driver
          );
        }
        setSubmitted(true);
      }
    } catch {
      setError('Network error submitting driver onboarding.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-gradient-to-r from-[#0F1F3D] to-[#1A3260] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[12px] font-medium text-[#4ADE80] tracking-[0.01em]">Verified Fleet Partner Onboarding</p>
            <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12]">Become a LuxLogix Driver Partner</h1>
            <p className="text-[15px] sm:text-[16px] font-normal text-slate-200 leading-[1.65]">
              Submit your commercial driving licence, vehicle RC, and verification documents. Once approved by our operations desk, receive verified cargo assignments directly in your Driver Panel.
            </p>
          </div>
          <Link
            href="/driver/login"
            className="px-4 py-2.5 text-[14px] font-semibold text-white border border-white/25 hover:bg-white/10 rounded-xl whitespace-nowrap self-start"
          >
            Already Registered? Sign In
          </Link>
        </div>

        {submitted ? (
          <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-[23px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#0F1F3D]">Driver Application Submitted</h2>
            <p className="text-[15px] font-normal text-slate-600 leading-[1.6] max-w-md mx-auto">
              Your KYC documents and vehicle registration are queued for Admin verification. You can monitor your approval status from your Driver Dashboard.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => router.push('/driver/dashboard')}
                className="px-6 py-3 text-[14px] sm:text-[15px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl"
              >
                Open Driver Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="space-y-4">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] border-b border-slate-100 pb-2">
                1. Personal &amp; Contact Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Legal Name" className="px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
                <input type="tel" required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Mobile Number" className="px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
                {!user && (
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create Driver Password (min 6 chars)" className="px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
                )}
              </div>
              <input type="text" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Residential Street Address" className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Base City" className="px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]" />
                <CustomSelect
                  ariaLabel="Driver Base State or UT"
                  value={state}
                  onChange={setState}
                  options={INDIAN_STATES_AND_UTS.map((s) => ({ value: s, label: s }))}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] border-b border-slate-100 pb-2 inline-flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#01A039]" />
                2. Licence, Vehicle &amp; KYC Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" required value={licenceNumber} onChange={(e) => setLicenceNumber(e.target.value.toUpperCase())} placeholder="Driving Licence Number (e.g. MH1220200012345)" className="px-3.5 py-2.5 min-h-[44px] text-[15px] font-normal tabular-nums border border-slate-300 rounded-xl focus:outline-none focus:border-[#01A039]" />
                <CustomSelect
                  ariaLabel="Driver Vehicle Category"
                  value={vehicleType}
                  onChange={setVehicleType}
                  options={VEHICLE_CATEGORIES.map((v) => ({ value: v.category, label: v.category }))}
                />
                <input type="text" required value={vehicleRegNumber} onChange={(e) => setVehicleRegNumber(e.target.value.toUpperCase())} placeholder="Vehicle Registration Number (e.g. MH-12-AB-1234)" className="px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
                <input type="text" required value={idDocumentRef} onChange={(e) => setIdDocumentRef(e.target.value.toUpperCase())} placeholder="PAN / Aadhaar Number (masked on storage)" className="px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#01A039]" />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D] border-b border-slate-100 pb-2">
                3. Document Uploads (Verification Queue)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
                <label className="border border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:border-[#01A039] space-y-1">
                  <span className="font-semibold text-[#0F1F3D] inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#01A039]" /> Upload Driving Licence
                  </span>
                  <p className="text-[12px] font-medium text-slate-500 truncate">{licenceDocName || 'PDF, JPG, PNG'}</p>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => setLicenceDocName(e.target.files?.[0]?.name || '')} />
                </label>
                <label className="border border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:border-[#01A039] space-y-1">
                  <span className="font-semibold text-[#0F1F3D] inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#01A039]" /> Upload Vehicle RC &amp; Insurance
                  </span>
                  <p className="text-[12px] font-medium text-slate-500 truncate">{vehicleDocName || 'PDF, JPG, PNG'}</p>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => setVehicleDocName(e.target.files?.[0]?.name || '')} />
                </label>
                <label className="border border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:border-[#01A039] space-y-1">
                  <span className="font-semibold text-[#0F1F3D] inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#01A039]" /> Upload Profile Photo
                  </span>
                  <p className="text-[12px] font-medium text-slate-500 truncate">{profilePhotoName || 'JPG, PNG'}</p>
                  <input type="file" accept=".jpg,.jpeg,.png" className="sr-only" onChange={(e) => setProfilePhotoName(e.target.files?.[0]?.name || '')} />
                </label>
              </div>
              <p className="text-[12px] font-medium text-slate-500 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                Identity numbers are masked at rest; documents are accessible only to authorized verification administrators.
              </p>
            </div>

            {error && <p className="text-[14px] text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] disabled:opacity-50 rounded-xl shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-150"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Driver Application for Verification
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
