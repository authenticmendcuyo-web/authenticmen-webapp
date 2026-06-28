'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Training } from '@/lib/data';
import { MONTH_OPTIONS, daysInMonth, buildDob } from '@/lib/dob';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

const REQUIRED_CODE = 'authenticmendcuyo2026';

const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
const DEPT_OPTIONS = ['Ushering', 'Media', 'Finance', 'Sanctuary', 'Missions', 'Facility', 'Choir', 'Follow-up', 'Intercessory', 'Greeters', 'Other'];
const GENOTYPE_OPTIONS = ['AA', 'AS', 'SS', 'AC', 'SC', 'CC'];
const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const TRAINING_OPTIONS: { value: Training; label: string }[] = [
  { value: 'DCA', label: 'DCA' },
  { value: 'DLI', label: 'DLI' },
  { value: 'Encounter', label: 'Encounter' },
];

// ─── Reusable primitives ──────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-1">*</span>}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 placeholder:text-stone-300 text-base transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/15 disabled:opacity-50"
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { placeholder?: string }) {
  const { placeholder, ...rest } = props;
  return (
    <div className="relative">
      <select
        {...rest}
        className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 text-base transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/15 disabled:opacity-50 appearance-none"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {props.children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-stone-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
        </svg>
      </div>
    </div>
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 placeholder:text-stone-300 text-base transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/15 disabled:opacity-50 resize-none"
    />
  );
}

function TrainingsField({
  value,
  onChange,
  disabled,
}: {
  value: Training[];
  onChange: (value: Training[]) => void;
  disabled?: boolean;
}) {
  function toggle(t: Training) {
    onChange(value.includes(t) ? value.filter(v => v !== t) : [...value, t]);
  }
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {TRAINING_OPTIONS.map(({ value: t, label }) => {
        const selected = value.includes(t);
        return (
          <button
            key={t}
            type="button"
            disabled={disabled}
            onClick={() => toggle(t)}
            aria-pressed={selected}
            className={`rounded-lg border px-3 py-3 text-sm font-semibold text-center transition-all disabled:opacity-50 ${
              selected
                ? 'border-dc bg-dc/5 text-dc'
                : 'border-stone-200 bg-stone-50 text-stone-500 hover:border-stone-300'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Section divider within the form ─────────────────────────────────────────

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pt-2">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-400">{title}</span>
        <div className="flex-1 h-px bg-stone-100" />
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

// ─── Success screen ───────────────────────────────────────────────────────────

function SuccessView({ name, onReset }: { name: string; onReset: () => void }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-stone-950">
      <Image
        src="/authentic2.jpg"
        alt="Authentic Men in worship together"
        fill
        priority
        className="object-cover object-center opacity-50"
      />
      <div className="absolute inset-0 bg-linear-to-b from-stone-950/75 via-stone-950/70 to-stone-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_38%,rgba(245,158,11,0.10),transparent_70%)]" />

      <div className="relative z-10 max-w-md w-full text-center px-6 py-20">
        {/* Amber ring + check */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full bg-amber-500/20 motion-safe:animate-ping [animation-duration:2.2s]" />
          <div
            className="relative w-24 h-24 rounded-full border-2 border-amber-400/50 bg-amber-500/10 backdrop-blur-sm flex items-center justify-center motion-safe:animate-[scaleIn_0.5s_ease-out]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-10 h-10 text-amber-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
        </div>

        <div className="motion-safe:animate-[fadeUp_0.6s_ease-out_0.15s_backwards]">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400/90 mb-4">
            Registration complete
          </p>
          <h1 className="text-5xl sm:text-6xl font-serif font-bold text-white leading-[1.05] mb-6">
            Welcome,<br />{name.split(' ')[0]}.
          </h1>
          <p className="text-white/60 leading-relaxed mb-3 text-[15px] max-w-sm mx-auto">
            You&rsquo;re now part of the Authentic Men register. Our leaders look forward to
            walking this journey of faith and brotherhood with you.
          </p>
          <p className="text-white/30 italic text-sm mb-10">
            &ldquo;Iron sharpens iron, and one man sharpens another.&rdquo;
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center motion-safe:animate-[fadeUp_0.6s_ease-out_0.3s_backwards]">
          <button
            onClick={onReset}
            className="bg-dc hover:bg-dc-dark cursor-pointer text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950"
          >
            Register another brother
          </button>
          <Link
            href="/"
            className="border border-white/20 hover:border-white/40 text-white/80 hover:text-white font-medium px-6 py-3.5 rounded-lg text-sm transition-colors text-center"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function RegisterPage() {
  const [accessCode, setAccessCode]   = useState('');
  const [formState, setFormState]     = useState<FormState>('idle');
  const [error, setError]             = useState('');
  const [maritalStatus, setMarital]   = useState('');
  const [dobMonth, setDobMonth]       = useState('');
  const [dobDay, setDobDay]           = useState('');
  const [trainings, setTrainings]     = useState<Training[]>([]);
  const [registeredName, setRegName]  = useState('');

  const codeValid = accessCode === REQUIRED_CODE;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!codeValid) return;
    setFormState('submitting');
    setError('');

    const data  = new FormData(e.currentTarget);
    const input = {
      fullName:         (data.get('fullName') as string)         || '',
      phone:            (data.get('phone') as string)            || '',
      email:            (data.get('email') as string)             || '',
      dob:              buildDob(dobMonth, dobDay),
      maritalStatus:    (data.get('maritalStatus') as string)    || undefined,
      anniversary:      (data.get('anniversary') as string)      || undefined,
      area:             (data.get('area') as string)             || undefined,
      occupation:       (data.get('occupation') as string)       || undefined,
      department:       (data.get('department') as string)       || undefined,
      businessName:     (data.get('businessName') as string)     || undefined,
      businessServices: (data.get('businessServices') as string) || undefined,
      genotype:         (data.get('genotype') as string)         || undefined,
      bloodGroup:       (data.get('bloodGroup') as string)       || undefined,
      trainings,
      website:          (data.get('website') as string)          || undefined,
    };

    const result = await dataLayer.registerMember(input);

    if (result.ok) {
      setRegName(input.fullName);
      setFormState('success');
    } else {
      setError(result.error || 'Something went wrong. Please try again.');
      setFormState('error');
    }
  }

  function handleReset() {
    setAccessCode('');
    setFormState('idle');
    setError('');
    setMarital('');
    setDobMonth('');
    setDobDay('');
    setTrainings([]);
    setRegName('');
  }

  if (formState === 'success') return <SuccessView name={registeredName} onReset={handleReset} />;

  const isSubmitting = formState === 'submitting';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Left panel — branding ────────────────────────────────── */}
      <aside className="hidden lg:flex lg:w-[42%] xl:w-1/3 bg-stone-950 flex-col justify-between p-12 xl:p-14 sticky top-0 h-screen overflow-hidden">

        {/* Amber accent — vertical rule on the right edge */}
        <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-amber-500/30 to-transparent" />

        {/* Corner light bleed */}
        <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-amber-500/[0.04] blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-12 w-48 h-48 rounded-full bg-dc/[0.06] blur-3xl pointer-events-none" />

        {/* Top — logo */}
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-white/8 ring-1 ring-white/10 flex items-center justify-center transition-colors group-hover:bg-white/12">
              <Image src="/dclogo.png" alt="Dominion City" width={24} height={24} className="object-contain" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 leading-none mb-0.5">
                Dominion City Uyo
              </p>
              <span className="text-sm font-serif font-bold text-white leading-none">
                Authentic Men
              </span>
            </div>
          </Link>
        </div>
        <div className="relative flex-1 flex flex-col justify-center py-16">
          {/* Large decorative verse number */}
          <div className="font-serif text-[9rem] xl:text-[11rem] font-bold leading-none text-white/[0.04] select-none mb-6 -ml-2">
            27
          </div>

          {/* Pull the content up over the ghost number */}
          <div className="-mt-20 relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-500/70 mb-5">
              Proverbs 27:17
            </p>
            <h1 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-[1.2] mb-6">
              Iron sharpens iron,<br />
              and one man<br />
              sharpens another.
            </h1>
            <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
              Add your name to the official Authentic Men register. Your leaders want to know
              who you are and walk this journey with you.
            </p>
          </div>
        </div>

        {/* Bottom — three trust signals */}
        <div className="relative space-y-3.5">
          {[
            { icon: '⏱', text: 'Takes less than 2 minutes' },
            { icon: '🔒', text: 'Accessible only to Authentic Men leadership' },
            { icon: '🤝', text: 'Your leaders will be able to follow up with you' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <span className="text-base select-none">{icon}</span>
              <span className="text-stone-400 text-xs leading-relaxed">{text}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Right panel — form ───────────────────────────────────── */}
      <main className="flex-1 flex flex-col bg-white overflow-y-auto">

        {/* Mobile header */}
        <div className="lg:hidden bg-stone-950 px-5 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center ring-1 ring-white/10">
              <Image src="/dclogo.png" alt="Dominion City" width={20} height={20} className="object-contain" />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-stone-500 leading-none mb-0.5">Dominion City Uyo</p>
              <span className="text-xs font-serif font-bold text-white leading-none">Authentic Men</span>
            </div>
          </Link>
        </div>

        {/* Form container — vertically padded, max-width centered */}
        <div className="flex-1 w-full max-w-xl mx-auto px-6 sm:px-8 py-10 sm:py-14">

          {/* Page header */}
          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-widest text-dc mb-2">
              Member registration
            </p>
            <h2 className="text-3xl font-serif font-bold text-stone-900 leading-tight mb-2">
              Your details
            </h2>
            <p className="text-stone-400 text-sm">
              Required fields are marked <span className="text-red-400 font-medium">*</span>
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-6 flex items-start gap-3 px-4 py-3.5 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 mt-0.5 shrink-0">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-6">

            {/* Honeypot */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

            {/* ── Contact ─────────────────── */}
            <FormSection title="Contact">
              <div>
                <FieldLabel required>Full name</FieldLabel>
                <Input name="fullName" type="text" placeholder="Chukwuemeka Obi" autoComplete="name" required disabled={isSubmitting} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>Phone / WhatsApp</FieldLabel>
                  <Input name="phone" type="tel" placeholder="08031234567" autoComplete="tel" required disabled={isSubmitting} />
                </div>
                <div>
                  <FieldLabel required>Email address</FieldLabel>
                  <Input name="email" type="email" placeholder="you@example.com" autoComplete="email" required disabled={isSubmitting} />
                </div>
              </div>
              <div>
                <FieldLabel>Area / Zone</FieldLabel>
                <Input name="area" type="text" placeholder="e.g. Uyo Central, Ewet Housing…" disabled={isSubmitting} />
              </div>
            </FormSection>

            {/* ── Personal ────────────────── */}
            <FormSection title="Personal">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Date of birth</FieldLabel>
                  <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                      <Select
                        value={dobMonth}
                        onChange={e => { setDobMonth(e.target.value); setDobDay(''); }}
                        placeholder="Month"
                        disabled={isSubmitting}
                      >
                        {MONTH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </Select>
                    </div>
                    <div className="flex-1 min-w-0">
                      <Select
                        value={dobDay}
                        onChange={e => setDobDay(e.target.value)}
                        placeholder="Day"
                        disabled={isSubmitting || !dobMonth}
                      >
                        {Array.from({ length: daysInMonth(dobMonth) }, (_, i) => i + 1).map(d => (
                          <option key={d} value={String(d).padStart(2, '0')}>{d}</option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>
                <div>
                  <FieldLabel>Marital status</FieldLabel>
                  <Select
                    name="maritalStatus"
                    value={maritalStatus}
                    onChange={e => setMarital(e.target.value)}
                    placeholder="Select…"
                    disabled={isSubmitting}
                  >
                    {MARITAL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
              </div>

              {maritalStatus === 'Married' && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                  <FieldLabel>Wedding anniversary</FieldLabel>
                  <Input name="anniversary" type="date" disabled={isSubmitting} />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Genotype</FieldLabel>
                  <Select name="genotype" placeholder="Select…" disabled={isSubmitting}>
                    {GENOTYPE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Blood group</FieldLabel>
                  <Select name="bloodGroup" placeholder="Select…" disabled={isSubmitting}>
                    {BLOOD_GROUP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
              </div>
            </FormSection>

            {/* ── Trainings ──────────────── */}
            <FormSection title="Trainings">
              <div>
                <FieldLabel>Which Dominion City trainings have you completed?</FieldLabel>
                <p className="text-stone-400 text-xs mb-3 -mt-1">Select any that apply — it&rsquo;s fine if you haven&rsquo;t done any yet.</p>
                <TrainingsField value={trainings} onChange={setTrainings} disabled={isSubmitting} />
              </div>
            </FormSection>

            {/* ── Fellowship ──────────────── */}
            <FormSection title="Fellowship">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Occupation</FieldLabel>
                  <Input name="occupation" type="text" placeholder="e.g. Engineer, Teacher, Businessman…" disabled={isSubmitting} />
                </div>
                <div>
                  <FieldLabel>Department in church</FieldLabel>
                  <Select name="department" placeholder="Select…" disabled={isSubmitting}>
                    {DEPT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
              </div>
              <div>
                <FieldLabel>Name of company / organization / business</FieldLabel>
                <Input name="businessName" type="text" placeholder="e.g. Obi Structures Ltd" disabled={isSubmitting} />
              </div>
              <div>
                <FieldLabel>What are your services or products?</FieldLabel>
                <Textarea name="businessServices" placeholder="e.g. Wedding cakes and pastries, Tax consulting, Phone repairs…" disabled={isSubmitting} />
              </div>
            </FormSection>

            {/* ── Access code gate ─────────────────────────────────── */}
            <div className="pt-2">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-400">Access code</span>
                <div className="flex-1 h-px bg-stone-100" />
              </div>
              <div className={`rounded-xl border p-4 transition-colors ${codeValid ? 'border-emerald-200 bg-emerald-50/60' : 'border-stone-200 bg-stone-50'}`}>
                <div className="flex items-center gap-2 mb-2.5">
                  {codeValid ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-emerald-500 shrink-0">
                      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-400 shrink-0">
                      <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
                    </svg>
                  )}
                  <span className={`text-xs font-semibold ${codeValid ? 'text-emerald-600' : 'text-stone-500'}`}>
                    {codeValid ? 'Access granted — you\'re good to go' : 'Enter the access code shared by your coordinator'}
                  </span>
                </div>
                <input
                  type="text"
                  value={accessCode}
                  onChange={e => setAccessCode(e.target.value)}
                  placeholder="Access code"
                  autoComplete="off"
                  spellCheck={false}
                  className={`w-full rounded-lg border px-4 py-3 text-stone-900 placeholder:text-stone-300 text-base font-mono transition-all focus:outline-none focus:ring-2 ${
                    codeValid
                      ? 'border-emerald-300 bg-white focus:border-emerald-400 focus:ring-emerald-200/50'
                      : 'border-stone-200 bg-white focus:border-dc focus:ring-dc/15'
                  }`}
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting || !codeValid}
                className="w-full bg-dc cursor-pointer text-white font-semibold py-4 rounded-lg text-sm tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                    </svg>
                    Submitting…
                  </>
                ) : 'Join Authentic Men'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
