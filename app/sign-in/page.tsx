'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { dataLayer } from '@/lib/data';
import { FieldRow, inputCls } from '../admin/_components/shared';

export default function SignInPage() {
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await dataLayer.signIn(email, password);
    if (res.ok) {
      router.push('/admin/dashboard');
      router.refresh();
    } else {
      setError(res.error || 'Invalid credentials.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Brand mark */}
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

        {/* Card */}
        <div className="bg-white rounded-2xl border border-stone-100 p-8">
          <h1 className="text-xl font-bold text-stone-900 mb-1">Admin sign in</h1>
          <p className="text-sm text-stone-400 mb-6">
            Leaders only — members do not sign in here.
          </p>

          {error && (
            <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <FieldRow label="Email address">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
                placeholder="you@dominioncity.cc"
                className={inputCls}
              />
            </FieldRow>
            <FieldRow label="Password">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className={inputCls}
              />
            </FieldRow>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-dc hover:bg-dc-dark text-white font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
