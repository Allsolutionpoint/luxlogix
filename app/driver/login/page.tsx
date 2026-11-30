'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn, Truck } from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { LuxLogixMark } from '@/src/components/Navbar.tsx';

export default function DriverLoginPage() {
  const router = useRouter();
  const { user, signInWithGoogle, setSessionFromServer } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && (user.role === 'driver' || user.role === 'admin')) {
      router.replace('/driver/dashboard');
    }
  }, [user, router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password, expectedRole: 'driver' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Driver login failed.');
      } else {
        setSessionFromServer(data.token, data.user, data.driver);
        router.push('/driver/dashboard');
      }
    } catch {
      setError('Network error signing in.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setLoading(true);
    try {
      const signed = await signInWithGoogle();
      if (signed) router.push('/driver/dashboard');
    } catch {
      setError('Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-3">
          <LuxLogixMark compact />
          <div className="space-y-1.5">
            <p className="text-[12px] font-medium text-[#017A2B] inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4" /> LuxLogix Fleet Portal
            </p>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">Driver Sign In</h1>
            <p className="text-[15px] font-normal text-slate-600 leading-[1.6]">
              Access assigned shipments, navigation, live GPS consent controls, and delivery payouts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full py-2.5 text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Sign in with Google
        </button>

        <div className="relative flex items-center text-[12px] font-medium text-slate-400">
          <span className="flex-1 border-t border-slate-200" />
          <span className="px-3">or driver credentials</span>
          <span className="flex-1 border-t border-slate-200" />
        </div>

        <form onSubmit={handleLogin} className="space-y-3.5">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Registered Driver Email" className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg" />
          {error && <p className="text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#0F1F3D] hover:bg-[#192F57] rounded-xl transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            Sign In to Driver Panel
          </button>
        </form>

        <p className="text-[12px] font-normal text-slate-600 text-center pt-2 border-t border-slate-100">
          New driver or fleet owner?{' '}
          <Link href="/become-driver" className="font-semibold text-[#017A2B] hover:underline">
            Register as a Driver
          </Link>
        </p>
      </div>
    </div>
  );
}
