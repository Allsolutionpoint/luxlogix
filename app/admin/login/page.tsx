'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { LuxLogixMark } from '@/src/components/Navbar.tsx';

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, adminClaimed, signInWithGoogle, setSessionFromServer } = useAuth();

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'admin') {
      router.replace('/admin');
    }
  }, [user, router]);

  async function handleGoogleAdmin() {
    setError('');
    setLoading(true);
    try {
      const signed = await signInWithGoogle();
      if (signed?.role === 'admin') {
        router.push('/admin');
      } else if (signed) {
        setError('Signed-in Google account does not have administrator privileges. Use the administrator passcode below.');
      }
    } catch {
      setError('Google Sign-In was cancelled or failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePasscodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!adminClaimed && passcode !== confirmPasscode) {
      setError('Passcodes do not match. Please enter the same passcode twice to claim admin setup.');
      return;
    }

    setLoading(true);
    try {
      const action = adminClaimed ? 'admin_login' : 'admin_claim';
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Administrator authentication failed.');
      } else {
        setSessionFromServer(data.token, data.user, null);
        router.push('/admin');
      }
    } catch {
      setError('Network error while connecting to authentication service.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-3">
          <LuxLogixMark compact />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#017A2B]">
              <ShieldCheck className="w-4 h-4" />
              <span>LuxLogix Operations Control</span>
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">
              {adminClaimed ? 'Administrator Sign In' : 'First-Run Administrator Setup'}
            </h1>
            <p className="text-[15px] font-normal text-slate-600 leading-[1.6]">
              {adminClaimed
                ? 'Authorized operations staff only. Sign in with the owner Google account or administrator passcode.'
                : 'No administrator passcode is configured yet. Create a strong passcode (minimum 6 characters) to initialize control-tower access.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleAdmin}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
        >
          Sign In with Authorized Google Account
        </button>

        <div className="relative flex items-center text-[12px] font-medium text-slate-400">
          <span className="flex-1 border-t border-slate-200" />
          <span className="px-3">or administrator passcode</span>
          <span className="flex-1 border-t border-slate-200" />
        </div>

        <form onSubmit={handlePasscodeSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">
              {adminClaimed ? 'Administrator Passcode' : 'Create Administrator Passcode'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode (min 6 chars)"
                className="w-full pl-9 pr-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {!adminClaimed && (
            <div>
              <label className="block text-[12px] font-medium text-[#0F1F3D] mb-1.5">Confirm Administrator Passcode</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full pl-9 pr-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          )}

          {error && <p className="text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            {adminClaimed ? 'Access Control Tower' : 'Claim & Open Admin Console'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[12px] font-medium text-slate-600">
          <Link href="/customer/login" className="hover:text-[#017A2B] inline-flex items-center gap-1">
            Customer Portal <ArrowRight className="w-3 h-3" />
          </Link>
          <Link href="/driver/login" className="hover:text-[#017A2B] inline-flex items-center gap-1">
            Driver Portal <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
