'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '@/src/lib/firebase.ts';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  phone?: string | null;
  role: 'customer' | 'driver' | 'admin';
  companyName?: string | null;
  gstNumber?: string | null;
}

export interface DriverProfile {
  id: number;
  userUid: string;
  fullName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  licenceNumber: string;
  vehicleType: string;
  vehicleRegNumber: string;
  idDocumentRef: string | null;
  licenceDocName: string | null;
  vehicleDocName: string | null;
  profilePhotoName: string | null;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  availabilityStatus: 'available' | 'on_delivery' | 'offline';
  gpsConsent: boolean;
  currentLat: number | null;
  currentLng: number | null;
  lastLocationAt: string | null;
  totalEarningsInr: number;
}

interface AuthContextValue {
  user: AppUser | null;
  driver: DriverProfile | null;
  token: string | null;
  loading: boolean;
  adminClaimed: boolean;
  signInWithGoogle: () => Promise<AppUser | null>;
  setSessionFromServer: (token: string, user: AppUser, driver?: DriverProfile | null) => void;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminClaimed, setAdminClaimed] = useState(true);
  const tokenRef = useRef<string | null>(null);

  const syncWithBackend = useCallback(async (bearerToken: string) => {
    const res = await fetch('/api/auth/session', {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setAdminClaimed(Boolean(data.adminClaimed));
      if (data.authenticated && data.user) {
        setUser(data.user);
        setDriver(data.driver || null);
        return data.user as AppUser;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    let active = true;
    // Fetch initial adminClaimed flag
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((d) => {
        if (active && typeof d.adminClaimed === 'boolean') {
          setAdminClaimed(d.adminClaimed);
        }
      })
      .catch(() => {});

    const unsub = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (!active) return;
      if (fbUser) {
        try {
          const idToken = await fbUser.getIdToken();
          tokenRef.current = idToken;
          setToken(idToken);
          await syncWithBackend(idToken);
        } catch (err) {
          console.error('Firebase auth sync error:', err);
        }
      } else if (!tokenRef.current?.startsWith('llx.')) {
        tokenRef.current = null;
        setToken(null);
        setUser(null);
        setDriver(null);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsub();
    };
  }, [syncWithBackend]);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleAuthProvider);
    const idToken = await cred.user.getIdToken();
    tokenRef.current = idToken;
    setToken(idToken);
    const synced = await syncWithBackend(idToken);
    return synced;
  }, [syncWithBackend]);

  const setSessionFromServer = useCallback(
    (newToken: string, newUser: AppUser, newDriver?: DriverProfile | null) => {
      tokenRef.current = newToken;
      setToken(newToken);
      setUser(newUser);
      setDriver(newDriver ?? null);
      setAdminClaimed(true);
    },
    []
  );

  const refreshSession = useCallback(async () => {
    const activeToken = tokenRef.current;
    if (!activeToken) return;
    if (auth.currentUser && !activeToken.startsWith('llx.')) {
      const fresh = await auth.currentUser.getIdToken();
      tokenRef.current = fresh;
      setToken(fresh);
      await syncWithBackend(fresh);
      return;
    }
    await syncWithBackend(activeToken);
  }, [syncWithBackend]);

  const signOut = useCallback(async () => {
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    setDriver(null);
    try {
      await fbSignOut(auth);
    } catch {
      // Ignore if signed in via custom session
    }
  }, []);

  const authFetch = useCallback(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const headers = new Headers(init.headers || {});
    let activeToken = tokenRef.current;
    if (auth.currentUser && (!activeToken || !activeToken.startsWith('llx.'))) {
      activeToken = await auth.currentUser.getIdToken();
      tokenRef.current = activeToken;
      setToken(activeToken);
    }
    if (activeToken) {
      headers.set('Authorization', `Bearer ${activeToken}`);
    }
    if (init.body && !headers.has('Content-Type') && typeof init.body === 'string') {
      headers.set('Content-Type', 'application/json');
    }
    return fetch(input, { ...init, headers });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        driver,
        token,
        loading,
        adminClaimed,
        signInWithGoogle,
        setSessionFromServer,
        refreshSession,
        signOut,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
