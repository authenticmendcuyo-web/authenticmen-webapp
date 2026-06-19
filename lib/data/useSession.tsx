'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Role, Profile } from './types';
import { dataLayer } from './active';
import { nameFromEmail } from '@/lib/names';

export type SessionProfile = {
  id: string;
  email: string | null;
  firstName: string;
  lastName: string;
};

type SessionCtx = {
  profile: SessionProfile | null;
  role: Role | null;
  isLoading: boolean;
  isSigningOut: boolean;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  setRole: (r: Role) => void;
};

const SessionContext = createContext<SessionCtx | null>(null);

function splitName(fullName: string | null): { firstName: string; lastName: string } {
  const parts = (fullName ?? '').trim().split(/\s+/);
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') };
}

function toSessionProfile(p: Profile): SessionProfile {
  const name = p.full_name || nameFromEmail(p.email);
  return { id: p.id, email: p.email, ...splitName(name) };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [role,         setRoleState]    = useState<Role | null>(null);
  const [profile,      setProfile]      = useState<SessionProfile | null>(null);
  const [isLoading,    setIsLoading]    = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const refresh = useCallback(async () => {
    const session = await dataLayer.getSession();
    if (!session) {
      setRoleState(null);
      setProfile(null);
      setIsLoading(false);
      return;
    }
    setRoleState(session.role);
    setProfile(toSessionProfile(session));
    setIsLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    await dataLayer.signOut();
    setRoleState(null);
    setProfile(null);
    setIsSigningOut(false);
  }, []);

  // Dev-only: change the displayed role without a real sign-out/sign-in
  const setRole = useCallback((r: Role) => {
    setRoleState(r);
  }, []);

  return (
    <SessionContext.Provider value={{ profile, role, isLoading, isSigningOut, signOut, refresh, setRole }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within <SessionProvider>');
  return ctx;
}
