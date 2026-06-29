'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { dataLayer } from '@/lib/data';

export default function AcceptInvitePage() {
  const router = useRouter();
  const [checking,  setChecking]  = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [error,     setError]     = useState('');
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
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
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Left panel ───────────────────────────────────────────────────── */}
      <aside className="hidden lg:flex lg:w-[44%] xl:w-[40%] bg-stone-950 flex-col justify-between p-12 xl:p-14 sticky top-0 h-screen overflow-hidden">

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Image src="/authentic2.jpg" alt="" fill className="object-cover opacity-[0.07]" />
          <div className="absolute inset-0 bg-linear-to-b from-stone-950/80 via-stone-950/70 to-stone-950" />
        </div>
        <div className="absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-amber-500/20 to-transparent" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl" />
        <div className="absolute -bottom-20 -right-12 w-52 h-52 rounded-full bg-dc/6 blur-3xl" />

        {/* Logo */}
        <div className="relative">
          <div className="inline-flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/8 ring-1 ring-white/10 flex items-center justify-center">
              <Image src="/dclogo.png" alt="Dominion City" width={24} height={24} className="object-contain" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 leading-none mb-0.5">Dominion City Uyo</p>
              <span className="text-sm font-serif font-bold text-white leading-none">Authentic Men</span>
            </div>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative flex-1 flex flex-col justify-center py-16">
          <div className="font-serif text-[8rem] xl:text-[9.5rem] font-bold leading-none text-white/4 select-none mb-6 -ml-2">
            AM
          </div>
          <div className="-mt-16 relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-500/70 mb-5">You&rsquo;re invited</p>
            <h1 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-[1.22] mb-6">
              Joining the<br />
              leadership of<br />
              Authentic Men.
            </h1>
            <p className="text-stone-400 text-[13.5px] leading-relaxed max-w-xs">
              Set a password to complete your admin account and start serving the brotherhood.
            </p>
          </div>
        </div>

        {/* Trust signals */}
        <div className="relative space-y-3.5">
          {[
            { icon: '🤝', text: 'You now carry the register for the brotherhood' },
            { icon: '🔒', text: 'Member data is accessible only to the leadership team' },
            { icon: '⚡', text: 'Changes you make appear live for all admins' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <span className="text-base select-none">{icon}</span>
              <span className="text-stone-400 text-xs leading-relaxed">{text}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Right panel ──────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col bg-[#fafaf9]">

        {/* Mobile header */}
        <div className="lg:hidden bg-stone-950 px-5 py-4 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center ring-1 ring-white/10">
            <Image src="/dclogo.png" alt="Dominion City" width={20} height={20} className="object-contain" />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-widest text-stone-500 leading-none mb-0.5">Dominion City Uyo</p>
            <span className="text-xs font-serif font-bold text-white leading-none">Authentic Men</span>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-12">
          <div className="w-full max-w-sm">

            {checking ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
              </div>
            ) : !hasSession ? (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-500 mb-2">Link expired</p>
                <h2 className="text-[1.85rem] font-serif font-bold text-stone-900 leading-tight mb-3">
                  This invite has expired.
                </h2>
                <p className="text-stone-400 text-[13px]">
                  Ask a super admin to send you a new invite link.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-dc mb-2">Account setup</p>
                  <h2 className="text-[1.85rem] font-serif font-bold text-stone-900 leading-tight">
                    Set your password.
                  </h2>
                  <p className="text-stone-400 text-[13px] mt-1">
                    Choose a strong password to secure your admin account.
                  </p>
                </div>

                {error && (
                  <div className="mb-5 flex items-start gap-3 px-4 py-3.5 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 mt-0.5 shrink-0 text-red-400">
                      <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                    </svg>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="rounded-2xl border border-stone-100 overflow-hidden">
                    <div className="bg-stone-50 px-5 py-3 border-b border-stone-100">
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">New password</span>
                    </div>
                    <div className="bg-white p-5 space-y-4">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                          Password
                        </label>
                        <input
                          type="password"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          required
                          autoComplete="new-password"
                          autoFocus
                          placeholder="At least 8 characters"
                          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-300 text-[15px] transition-all focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                          Confirm password
                        </label>
                        <input
                          type="password"
                          value={confirm}
                          onChange={e => setConfirm(e.target.value)}
                          required
                          autoComplete="new-password"
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-300 text-[15px] transition-all focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-dc hover:bg-dc-dark text-white font-semibold py-4 rounded-xl text-[14px] tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-md shadow-dc/15 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                        </svg>
                        Saving…
                      </>
                    ) : (
                      <>
                        Set password &amp; continue
                        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 opacity-70">
                          <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                        </svg>
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
