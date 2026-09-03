'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer } from '@/lib/data';
import type { PrayerRequestType } from '@/lib/data';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

const BRANCHES = ['Uyo — HQ', 'Oron Road', 'Ikot Ekpene', 'Eket', 'Abak', 'Atiku', 'IBB', 'Nwaniba'];

// ─── Primitive components — same conventions as /register ─────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-1">*</span>}
      {!required && <span className="text-gray-400 normal-case font-medium tracking-normal ml-1">(optional)</span>}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-gray-900 placeholder:text-stone-300 text-[15px] transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 disabled:bg-stone-50"
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { placeholder?: string }) {
  const { placeholder, children, ...rest } = props;
  return (
    <div className="relative">
      <select
        {...rest}
        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-gray-900 text-[15px] transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 appearance-none"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-stone-350">
          <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
        </svg>
      </div>
    </div>
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={5}
      {...props}
      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-gray-900 placeholder:text-stone-300 text-[15px] leading-relaxed transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 resize-none"
    />
  );
}

// ─── Success screen ─────────────────────────────────────────────────────────────

function SuccessView({ type, onReset }: { type: PrayerRequestType; onReset: () => void }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0f2e]">
      <div
        className="absolute inset-0 opacity-[0.3] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 60% 60% at 50% 40%, black 30%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 40%, black 30%, transparent 85%)',
        }}
      />
      <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-dc/12 blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-gold/10 blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-sm px-6 py-20 flex flex-col items-center text-center">
        <div className="relative mb-8 motion-safe:animate-[scaleIn_0.55s_cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute -inset-2 rounded-full border border-gold/25 motion-safe:animate-ping [animation-duration:2.8s]" />
          <div className="w-20 h-20 rounded-full ring-4 ring-gold/60 ring-offset-4 ring-offset-[#0a0f2e] bg-gold/10 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-8 h-8 text-gold">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
        </div>

        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold mb-5 motion-safe:animate-[fadeUp_0.55s_ease-out_0.1s_backwards]">
          Received
        </p>
        <h1 className="text-4xl font-serif font-bold text-white leading-tight mb-5 motion-safe:animate-[fadeUp_0.55s_ease-out_0.18s_backwards]">
          {type === 'prayer' ? 'We’re praying with you.' : 'Thank you for sharing.'}
        </h1>
        <p className="text-white/55 text-[15px] leading-relaxed mb-3 motion-safe:animate-[fadeUp_0.55s_ease-out_0.26s_backwards]">
          {type === 'prayer'
            ? 'Your pastoral team has received this and will reach out within 48 hours.'
            : 'Your testimony has been received and will bless the pastoral team.'}
        </p>
        <p className="text-white/40 italic text-sm mb-10 motion-safe:animate-[fadeUp_0.55s_ease-out_0.34s_backwards]">
          &ldquo;Cast all your anxiety on him, because he cares for you.&rdquo; &mdash; 1 Peter 5:7
        </p>

        <div className="w-full flex flex-col gap-3 motion-safe:animate-[fadeUp_0.55s_ease-out_0.42s_backwards]">
          <button
            onClick={onReset}
            className="w-full bg-gold hover:bg-gold-dark text-stone-950 font-semibold py-3.5 rounded-xl text-sm tracking-wide transition-colors"
          >
            Send another
          </button>
          <Link
            href="/"
            className="w-full border border-white/12 hover:border-white/25 text-white/60 hover:text-white/90 font-medium py-3.5 rounded-xl text-sm transition-colors text-center"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function PrayerPage() {
  const [type, setType] = useState<PrayerRequestType>('prayer');
  const [formState, setFormState] = useState<FormState>('idle');
  const [error, setError] = useState('');
  const [shareTestimony, setShareTestimony] = useState(false);

  const busy = formState === 'submitting';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setFormState('submitting');

    const data = new FormData(e.currentTarget);
    const input = {
      type,
      fullName: (data.get('fullName') as string) || '',
      email: (data.get('email') as string) || undefined,
      phone: (data.get('phone') as string) || undefined,
      branch: (data.get('branch') as string) || undefined,
      message: (data.get('message') as string) || '',
      shareTestimony,
      website: (data.get('website') as string) || undefined,
    };

    const result = await dataLayer.submitPrayerRequest(input);
    if (result.ok) {
      setFormState('success');
    } else {
      setError(result.error || 'Something went wrong. Please try again.');
      setFormState('error');
    }
  }

  function handleReset() {
    setFormState('idle');
    setError('');
    setShareTestimony(false);
  }

  if (formState === 'success') {
    return <SuccessView type={type} onReset={handleReset} />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Left panel — branding ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex lg:w-[42%] xl:w-[38%] bg-[#0a0f2e] flex-col justify-between p-12 xl:p-14 sticky top-0 h-screen overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.3] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse 75% 65% at 20% 40%, black 30%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 20% 40%, black 30%, transparent 85%)',
          }}
        />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-dc/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-12 w-52 h-52 rounded-full bg-gold/10 blur-3xl pointer-events-none" />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <Image src="/dclogo.png" alt="Authentic Men" width={36} height={36} className="object-contain" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 leading-none mb-0.5">Dominion City Akwa Ibom</p>
              <span className="text-sm font-serif font-bold text-white leading-none">Authentic Men</span>
            </div>
          </Link>
        </div>

        <div className="relative flex-1 flex flex-col justify-center py-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold mb-5">Prayer &amp; testimony</p>
          <h1 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-[1.22] mb-6">
            Tell us what<br />you&rsquo;re carrying.
          </h1>
          <p className="text-white/50 text-[13.5px] leading-relaxed max-w-xs mb-10">
            Whether you need someone to pray with you, or you&rsquo;ve seen God move, this reaches
            our pastoral team directly.
          </p>
          <div className="border-l-2 border-gold/30 pl-4">
            <p className="text-white/70 italic text-sm leading-relaxed">
              &ldquo;Cast all your anxiety on him, because he cares for you.&rdquo;
            </p>
            <p className="text-gold/70 text-[10px] font-bold uppercase tracking-[0.15em] mt-2">1 Peter 5:7</p>
          </div>
        </div>

        <p className="relative text-white/40 text-xs leading-relaxed">
          Every message is read by our pastoral team, usually within 48 hours. Prayer requests
          stay between you and the pastoral team. A testimony is only shared publicly if you say we can.
        </p>
      </aside>

      {/* ── Right panel — form ────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col bg-[#fafaf9]">
        <div className="lg:hidden bg-[#0a0f2e] px-5 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/dclogo.png" alt="Authentic Men" width={20} height={20} className="object-contain" />
            <span className="text-xs font-serif font-bold text-white leading-none">Authentic Men</span>
          </Link>
        </div>

        <div className="flex-1 w-full max-w-xl mx-auto px-5 sm:px-8 py-9 sm:py-12">

          {/* Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full border border-stone-200 bg-white mb-8">
            {(['prayer', 'testimony'] as PrayerRequestType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-3 rounded-full text-sm font-semibold transition-colors ${
                  type === t ? 'bg-[#0a0f2e] text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {t === 'prayer' ? 'Request prayer' : 'Share a testimony'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-3 px-4 py-3.5 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 mt-0.5 shrink-0 text-red-400">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel required>Full name</FieldLabel>
                <Input name="fullName" type="text" placeholder="What should we call you?" autoComplete="name" required disabled={busy} />
              </div>
              <div>
                <FieldLabel required>Email address</FieldLabel>
                <Input name="email" type="email" placeholder="Where should we reply?" autoComplete="email" required disabled={busy} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Phone</FieldLabel>
                <Input name="phone" type="tel" placeholder="If you'd rather have a call" autoComplete="tel" disabled={busy} />
              </div>
              <div>
                <FieldLabel>Branch</FieldLabel>
                <Select name="branch" placeholder="Select your assembly…" disabled={busy}>
                  {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                </Select>
              </div>
            </div>

            <div>
              <FieldLabel required>{type === 'prayer' ? 'What can we pray about?' : 'What would you like to share?'}</FieldLabel>
              <Textarea
                name="message"
                placeholder="Tell us as much or as little as you'd like."
                required
                disabled={busy}
              />
            </div>

            {type === 'testimony' && (
              <label className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareTestimony}
                  onChange={(e) => setShareTestimony(e.target.checked)}
                  disabled={busy}
                  className="mt-0.5 w-4 h-4 rounded border-stone-300 text-dc focus:ring-dc/30"
                />
                <span className="text-sm text-gray-600 leading-relaxed">
                  It&rsquo;s okay to share this testimony publicly (on the website or in the fellowship).
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-gold hover:bg-gold-dark cursor-pointer text-stone-950 font-semibold py-4 rounded-full text-[14px] tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
            >
              {busy ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                  </svg>
                  Sending…
                </>
              ) : (
                <>
                  {type === 'prayer' ? 'Send my request' : 'Share my testimony'}
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 opacity-70">
                    <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
