'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { dataLayer } from '@/lib/data';
import { FieldRow, inputCls } from '../admin/_components/shared';

export default function AcceptInvitePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // supabase-js parses the invite token out of the URL hash on load —
    // give it a tick, then check whether a session was actually established.
    const timer = setTimeout(async () => {
      const session = await dataLayer.getSession();
      setHasSession(!!session);
      setChecking(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }

    setSaving(true);
    const res = await dataLayer.updatePassword(password);
    if (res.ok) {
      router.push('/admin/dashboard');
      router.refresh();
    } else {
      setError(res.error || 'Something went wrong. Please try again.');
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-dc flex items-center justify-center shadow-sm shadow-dc/20">
            <Image src="/dclogo.png" alt="Authentic Men" width={42} height={42} className="object-contain" />
          </div>
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-stone-400 leading-none mb-1">
              Dominion City Uyo
            </p>
            <p className="text-lg font-bold text-stone-900 leading-none">
              Authentic Men
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-8">
          {checking ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
            </div>
          ) : !hasSession ? (
            <>
              <h1 className="text-xl font-bold text-stone-900 mb-1">Invite link expired</h1>
              <p className="text-sm text-stone-400">
                This invite link is no longer valid. Ask a super admin to send you a new one.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-stone-900 mb-1">Welcome to Authentic Men</h1>
              <p className="text-sm text-stone-400 mb-6">
                Set a password to finish setting up your admin account.
              </p>

              {error && (
                <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <FieldRow label="Password">
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    autoFocus
                    placeholder="At least 8 characters"
                    className={inputCls}
                  />
                </FieldRow>
                <FieldRow label="Confirm password">
                  <input
                    type="password"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className={inputCls}
                  />
                </FieldRow>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-dc hover:bg-dc-dark text-white font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving…' : 'Set password & continue'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
