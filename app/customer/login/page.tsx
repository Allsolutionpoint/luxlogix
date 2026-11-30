'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Loader2, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '@/src/components/AuthProvider.tsx';
import { LuxLogixMark } from '@/src/components/Navbar.tsx';

type Mode = 'login' | 'register' | 'forgot';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { user, signInWithGoogle, setSessionFromServer } = useAuth();
  const [mode, setMode] = useState<Mode>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (user && user.role !== 'driver') {
      router.replace(user.role === 'admin' ? '/admin' : '/customer/dashboard');
    }
  }, [user, router]);

  async function handleGoogle() {
    setError('');
    setLoading(true);
    try {
      const signed = await signInWithGoogle();
      if (signed) {
        router.push(signed.role === 'admin' ? '/admin' : '/customer/dashboard');
      }
    } catch {
      setError('Google Sign-In was cancelled or failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', email, password, expectedRole: 'any' }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Login failed.');
        } else {
          setSessionFromServer(data.token, data.user, data.driver);
          router.push(data.user.role === 'admin' ? '/admin' : '/customer/dashboard');
        }
      } else if (mode === 'register') {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'register', name, email, phone, password, companyName, gstNumber }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Registration failed.');
        } else {
          setSessionFromServer(data.token, data.user);
          router.push('/customer/dashboard');
        }
      } else if (mode === 'forgot') {
        if (resetStep === 'request') {
          const res = await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'forgot_password', email }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || 'Could not generate reset code.');
          } else {
            setInfo(
              data.previewResetCode
                ? `${data.message} Code: ${data.previewResetCode}`
                : data.message
            );
            setResetStep('confirm');
          }
        } else {
          const res = await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'reset_password', email, token: resetCode, newPassword }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || 'Could not reset password.');
          } else {
            setInfo(data.message);
            setMode('login');
            setResetStep('request');
          }
        }
      }
    } catch {
      setError('Network error communicating with authentication service.');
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
            <p className="text-[12px] font-medium text-[#017A2B]">LuxLogix Customer Portal</p>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.2] text-[#0F1F3D]">
              {mode === 'login' ? 'Customer Sign In' : mode === 'register' ? 'Create Customer Account' : 'Reset Password'}
            </h1>
            <p className="text-[15px] font-normal text-slate-600 leading-[1.6]">
              Access your bookings, GST invoices, saved pickup addresses, and live shipment alerts.
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg text-[13px] font-medium">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); setInfo(''); }}
            className={`py-2 rounded-md transition-colors ${mode === 'login' ? 'bg-white text-[#0F1F3D] font-semibold shadow-sm' : 'text-slate-600'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); setInfo(''); }}
            className={`py-2 rounded-md transition-colors ${mode === 'register' ? 'bg-white text-[#0F1F3D] font-semibold shadow-sm' : 'text-slate-600'}`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setMode('forgot'); setError(''); setInfo(''); }}
            className={`py-2 rounded-md transition-colors ${mode === 'forgot' ? 'bg-white text-[#0F1F3D] font-semibold shadow-sm' : 'text-slate-600'}`}
          >
            Forgot Password
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] sm:text-[15px] font-semibold text-[#0F1F3D] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
        >
          Continue with Google
        </button>

        <div className="relative flex items-center text-[12px] font-medium text-slate-400">
          <span className="flex-1 border-t border-slate-200" />
          <span className="px-3">or use email</span>
          <span className="flex-1 border-t border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg" />
              <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number" className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg" />
              <div className="grid grid-cols-2 gap-2.5">
                <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company (Optional)" className="px-3 py-2 text-[15px] font-normal border border-slate-300 rounded-lg" />
                <input type="text" value={gstNumber} onChange={(e) => setGstNumber(e.target.value.toUpperCase())} placeholder="GSTIN (Optional)" className="px-3 py-2 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg" />
              </div>
            </>
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg"
          />

          {mode !== 'forgot' && (
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg"
            />
          )}

          {mode === 'forgot' && resetStep === 'confirm' && (
            <>
              <input
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="6-Digit Reset Code"
                className="w-full px-3.5 py-2.5 text-[15px] font-normal tabular-nums border border-slate-300 rounded-lg"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="w-full px-3.5 py-2.5 text-[15px] font-normal border border-slate-300 rounded-lg"
              />
            </>
          )}

          {error && <p className="text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>}
          {info && <p className="text-[12px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg">{info}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-[14px] sm:text-[15px] font-semibold text-white bg-[#01A039] hover:bg-[#01822E] rounded-xl transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn className="w-4 h-4" />
            ) : mode === 'register' ? (
              <UserPlus className="w-4 h-4" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            {mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : resetStep === 'request'
              ? 'Send Reset Code'
              : 'Update Password'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[12px] font-medium text-slate-600">
          <Link href="/driver/login" className="hover:text-[#017A2B] inline-flex items-center gap-1">
            Driver Portal <ArrowRight className="w-3 h-3" />
          </Link>
          <Link href="/admin/login" className="hover:text-[#017A2B] inline-flex items-center gap-1">
            Admin Console <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
