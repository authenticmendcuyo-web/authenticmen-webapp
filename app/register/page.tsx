'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Training } from '@/lib/data';
import { MONTH_OPTIONS, daysInMonth, buildDob } from '@/lib/dob';
import { PhotoUpload } from '../_components/PhotoUpload';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
const DEPT_OPTIONS = ['Ushering', 'Media', 'Finance', 'Sanctuary', 'Sound/Tech', 'Missions', 'Facility', 'Choir', 'Follow-up', 'Intercessory', 'Greeters', 'Other'];
const GENOTYPE_OPTIONS = ['AA', 'AS', 'SS', 'AC', 'SC', 'CC'];
const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const TRAINING_OPTIONS: { value: Training; label: string }[] = [
  { value: 'DCA', label: 'DCA' },
  { value: 'DLI', label: 'DLI' },
  { value: 'Encounter', label: 'Encounter' },
];

const TRUST_SIGNALS = [
  {
    text: 'Takes less than 2 minutes',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
  {
    text: 'Accessible only to Authentic Men leadership',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
      </svg>
    ),
  },
  {
    text: 'Your leaders will be able to follow up with you',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
      </svg>
    ),
  },
];

// ─── Primitive components ─────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-1">*</span>}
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
      rows={3}
      {...props}
      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-gray-900 placeholder:text-stone-300 text-[15px] transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 resize-none"
    />
  );
}

function TrainingsField({ value, onChange, disabled }: {
  value: Training[];
  onChange: (v: Training[]) => void;
  disabled?: boolean;
}) {
  function toggle(t: Training) {
    onChange(value.includes(t) ? value.filter(v => v !== t) : [...value, t]);
  }
  return (
    <div className="grid grid-cols-3 gap-2">
      {TRAINING_OPTIONS.map(({ value: t, label }) => {
        const on = value.includes(t);
        return (
          <button
            key={t}
            type="button"
            disabled={disabled}
            onClick={() => toggle(t)}
            aria-pressed={on}
            className={`rounded-xl border py-3 text-sm font-semibold text-center transition-all disabled:opacity-40 ${
              on
                ? 'border-gold bg-gold text-stone-950 shadow-sm shadow-gold/25'
                : 'border-stone-200 bg-white text-gray-600 hover:border-stone-300'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// A flat section label + rule, not a nested card-in-a-card
function SectionGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4 pb-3 border-b border-stone-100">
        {title}
      </p>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

// ─── Success screen ───────────────────────────────────────────────────────────

function SuccessView({ name, photoPreview, onReset }: {
  name: string;
  photoPreview: string | null;
  onReset: () => void;
}) {
  const firstName = name.split(' ')[0];
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0f2e]">

      {/* Background */}
      <div
        className="absolute inset-0 opacity-[0.3] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 55% 55% at 50% 40%, black 30%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 55% 55% at 50% 40%, black 30%, transparent 85%)',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_38%,rgba(227,168,58,0.14),transparent_68%)]" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-6 py-20 flex flex-col items-center text-center">

        {/* Photo ring */}
        <div className="relative mb-8 motion-safe:animate-[scaleIn_0.55s_cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute -inset-2 rounded-full border border-gold/25 motion-safe:animate-ping [animation-duration:2.8s]" />
          {photoPreview ? (
            <div className="relative w-28 h-28 rounded-full overflow-hidden ring-4 ring-gold/70 ring-offset-4 ring-offset-[#0a0f2e] shadow-xl shadow-black/40">
              <Image src={photoPreview} alt={name} fill className="object-cover" unoptimized />
            </div>
          ) : (
            <div className="w-28 h-28 rounded-full ring-4 ring-gold/50 ring-offset-4 ring-offset-[#0a0f2e] bg-gold/10 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10 text-gold">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
          )}
        </div>

        {/* Text */}
        <div className="motion-safe:animate-[fadeUp_0.55s_ease-out_0.2s_backwards]">
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-gold/80 mb-5">
            Welcome to the brotherhood
          </p>
          <h1 className="text-[3.25rem] sm:text-6xl font-serif font-bold text-white leading-none mb-5">
            {firstName},<br />you&rsquo;re in.
          </h1>
          <p className="text-white/50 text-[14px] leading-relaxed max-w-65 mx-auto mb-3">
            You&rsquo;re now on the Authentic Men register. Your leaders will be in touch.
          </p>
          <p className="text-white/45 italic text-[13px] mb-10">
            &ldquo;Iron sharpens iron, and one man sharpens another.&rdquo;
          </p>
        </div>

        {/* CTAs */}
        <div className="w-full flex flex-col gap-3 motion-safe:animate-[fadeUp_0.55s_ease-out_0.38s_backwards]">
          <button
            onClick={onReset}
            className="w-full bg-gold hover:bg-gold-dark text-stone-950 font-semibold py-3.5 rounded-full text-sm tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f2e]"
          >
            Register another brother
          </button>
          <Link
            href="/"
            className="w-full border border-white/12 hover:border-white/25 text-white/60 hover:text-white/90 font-medium py-3.5 rounded-full text-sm transition-colors text-center"
          >
            Back to home
          </Link>
        </div>

        {/* Wordmark */}
        <div className="mt-14 flex items-center gap-2 opacity-30">
          <Image src="/dclogo.png" alt="" width={16} height={16} className="object-contain opacity-70" />
          <span className="text-[10px] uppercase tracking-[0.18em] text-white font-medium">Authentic Men · Dominion City</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main registration page ───────────────────────────────────────────────────

export default function RegisterPage() {
  const [accessCode, setAccessCode] = useState('');
  const [formState, setFormState]   = useState<FormState>('idle');
  const [error, setError]           = useState('');
  const [maritalStatus, setMarital] = useState('');
  const [dobMonth, setDobMonth]     = useState('');
  const [dobDay, setDobDay]         = useState('');
  const [trainings, setTrainings]   = useState<Training[]>([]);
  const [registeredName, setRegName]    = useState('');
  const [photoFile, setPhotoFile]       = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoUrl, setPhotoUrl]         = useState<string | null>(null);
  const [photoError, setPhotoError]     = useState('');

  const codeEntered = accessCode.trim() !== '';
  const busy = formState === 'submitting';

  // Picking a photo only shows a local preview. The upload happens on submit,
  // because the server only accepts it together with a valid access code.
  function handlePhotoFile(file: File) {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoError('');
    setPhotoUrl(null);
  }

  function handleInvalidPhoto(message: string) {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
    setPhotoUrl(null);
    setPhotoError(message);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!codeEntered || photoUploading) return;
    if (!photoFile) {
      setPhotoError('Please upload a clear photo of yourself.');
      return;
    }

    setError('');
    setPhotoError('');
    setFormState('submitting');
    const data = new FormData(e.currentTarget);

    // Upload once; if registration fails afterwards, a retry reuses the same URL.
    let uploadedUrl = photoUrl;
    if (!uploadedUrl) {
      setPhotoUploading(true);
      try {
        uploadedUrl = await dataLayer.uploadMemberPhoto(photoFile, accessCode);
        setPhotoUrl(uploadedUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Photo upload failed. Please try again.');
        setFormState('error');
        return;
      } finally {
        setPhotoUploading(false);
      }
    }

    const input = {
      fullName:         (data.get('fullName') as string)         || '',
      phone:            (data.get('phone') as string)            || '',
      email:            (data.get('email') as string)            || '',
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
      photoUrl:         uploadedUrl,
      accessCode,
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
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setAccessCode('');
    setFormState('idle');
    setError('');
    setMarital('');
    setDobMonth('');
    setDobDay('');
    setTrainings([]);
    setRegName('');
    setPhotoFile(null);
    setPhotoPreview(null);
    setPhotoUploading(false);
    setPhotoUrl(null);
    setPhotoError('');
  }

  if (formState === 'success') {
    return <SuccessView name={registeredName} photoPreview={photoPreview} onReset={handleReset} />;
  }

  const statusLabel = photoUploading ? 'Uploading photo…' : formState === 'submitting' ? 'Submitting…' : 'Join Authentic Men';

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
            maskImage: 'radial-gradient(ellipse 75% 65% at 30% 40%, black 30%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 30% 40%, black 30%, transparent 85%)',
          }}
        />
        <div className="absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-gold/20 to-transparent pointer-events-none" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-dc/12 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-12 w-52 h-52 rounded-full bg-gold/10 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-white/8 ring-1 ring-white/10 flex items-center justify-center transition-colors group-hover:bg-white/12">
              <Image src="/dclogo.png" alt="Dominion City" width={24} height={24} className="object-contain" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 leading-none mb-0.5">Dominion City Akwa Ibom</p>
              <span className="text-sm font-serif font-bold text-white leading-none">Authentic Men</span>
            </div>
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative flex-1 flex flex-col justify-center py-16">
          <div className="font-serif text-[8.5rem] xl:text-[10rem] font-bold leading-none text-white/[0.04] select-none mb-6 -ml-2">
            27
          </div>
          <div className="-mt-20 relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold mb-5">Proverbs 27:17</p>
            <h1 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-[1.22] mb-6">
              Iron sharpens iron,<br />
              and one man<br />
              sharpens another.
            </h1>
            <p className="text-white/50 text-[13.5px] leading-relaxed max-w-xs">
              Add your name to the official Authentic Men register. Your leaders want to know
              who you are and walk this journey with you.
            </p>
          </div>
        </div>

        {/* Trust signals */}
        <div className="relative space-y-3.5">
          {TRUST_SIGNALS.map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <span className="shrink-0 w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gold">
                {icon}
              </span>
              <span className="text-white/55 text-xs leading-relaxed">{text}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Right panel — form ────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col bg-[#fafaf9]">

        {/* Mobile header */}
        <div className="lg:hidden bg-[#0a0f2e] px-5 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center ring-1 ring-white/10">
              <Image src="/dclogo.png" alt="Dominion City" width={20} height={20} className="object-contain" />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-white/40 leading-none mb-0.5">Dominion City Akwa Ibom</p>
              <span className="text-xs font-serif font-bold text-white leading-none">Authentic Men</span>
            </div>
          </Link>
        </div>

        {/* Form area */}
        <div className="flex-1 w-full max-w-xl mx-auto px-5 sm:px-8 py-9 sm:py-12">

          {/* Page heading */}
          <div className="mb-7">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gold mb-2">Member registration</p>
            <h2 className="text-[1.85rem] font-serif font-bold text-gray-900 leading-tight">
              Your details
            </h2>
            <p className="text-gray-600 text-[13px] mt-1">
              Fields marked <span className="text-red-400 font-semibold">*</span> are required.
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-6 flex items-start gap-3 px-4 py-3.5 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 mt-0.5 shrink-0 text-red-400">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-7">

            {/* Honeypot */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

            {/* ── Photo ── */}
            <PhotoUpload
              preview={photoPreview}
              uploading={photoUploading}
              uploaded={!!photoUrl}
              photoError={photoError}
              disabled={busy}
              onFile={handlePhotoFile}
              onInvalidFile={handleInvalidPhoto}
            />

            {/* ── Contact ── */}
            <SectionGroup title="Contact">
              <div>
                <FieldLabel required>Full name</FieldLabel>
                <Input name="fullName" type="text" placeholder="Chukwuemeka Obi" autoComplete="name" required disabled={busy} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>Phone / WhatsApp</FieldLabel>
                  <Input name="phone" type="tel" placeholder="08031234567" autoComplete="tel" required disabled={busy} />
                </div>
                <div>
                  <FieldLabel required>Email address</FieldLabel>
                  <Input name="email" type="email" placeholder="you@example.com" autoComplete="email" required disabled={busy} />
                </div>
              </div>
              <div>
                <FieldLabel>Area / Zone</FieldLabel>
                <Input name="area" type="text" placeholder="e.g. Uyo Central, Ewet Housing…" disabled={busy} />
              </div>
            </SectionGroup>

            {/* ── Personal ── */}
            <SectionGroup title="Personal">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Date of birth</FieldLabel>
                  <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                      <Select value={dobMonth} onChange={e => { setDobMonth(e.target.value); setDobDay(''); }} placeholder="Month" disabled={busy}>
                        {MONTH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </Select>
                    </div>
                    <div className="flex-1 min-w-0">
                      <Select value={dobDay} onChange={e => setDobDay(e.target.value)} placeholder="Day" disabled={busy || !dobMonth}>
                        {Array.from({ length: daysInMonth(dobMonth) }, (_, i) => i + 1).map(d => (
                          <option key={d} value={String(d).padStart(2, '0')}>{d}</option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>
                <div>
                  <FieldLabel>Marital status</FieldLabel>
                  <Select name="maritalStatus" value={maritalStatus} onChange={e => setMarital(e.target.value)} placeholder="Select…" disabled={busy}>
                    {MARITAL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
              </div>

              {maritalStatus === 'Married' && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                  <FieldLabel>Wedding anniversary</FieldLabel>
                  {/* flex wrapper forces iOS Safari date input to fill full width */}
                  <div className="flex w-full">
                    <input
                      name="anniversary"
                      type="date"
                      disabled={busy}
                      className="flex-1 min-w-0 h-12.5 rounded-xl border border-stone-200 bg-white px-4 py-3 text-gray-900 text-[15px] transition-all focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 disabled:bg-stone-50"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Genotype</FieldLabel>
                  <Select name="genotype" placeholder="Select…" disabled={busy}>
                    {GENOTYPE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Blood group</FieldLabel>
                  <Select name="bloodGroup" placeholder="Select…" disabled={busy}>
                    {BLOOD_GROUP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </Select>
                </div>
              </div>
            </SectionGroup>

            {/* ── Church ── */}
            <SectionGroup title="Church">
              <div>
                <FieldLabel>Dominion City trainings completed</FieldLabel>
                <p className="text-gray-600 text-[12px] mb-3 -mt-1">Select any that apply, it&rsquo;s fine if you haven&rsquo;t done any yet.</p>
                <TrainingsField value={trainings} onChange={setTrainings} disabled={busy} />
              </div>
              <div>
                <FieldLabel>Department in church</FieldLabel>
                <Select name="department" placeholder="Select…" disabled={busy}>
                  {DEPT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </Select>
              </div>
            </SectionGroup>

            {/* ── Work ── */}
            <SectionGroup title="Work & Business">
              <div>
                <FieldLabel>Occupation</FieldLabel>
                <Input name="occupation" type="text" placeholder="e.g. Engineer, Teacher, Businessman…" disabled={busy} />
              </div>
              <div>
                <FieldLabel>Company / organization / business name</FieldLabel>
                <Input name="businessName" type="text" placeholder="e.g. Obi Structures Ltd" disabled={busy} />
              </div>
              <div>
                <FieldLabel>Services or products offered</FieldLabel>
                <Textarea name="businessServices" placeholder="e.g. Wedding cakes and pastries, Tax consulting, Phone repairs…" disabled={busy} />
              </div>
            </SectionGroup>

            {/* ── Access code ── */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4 pb-3 border-b border-stone-100">
                Access code
              </p>
              <div
                className={`rounded-xl border p-4 transition-colors ${
                  codeEntered ? 'border-emerald-200 bg-emerald-50/40' : 'border-stone-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-3">
                  {codeEntered ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-emerald-500 shrink-0">
                      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-gray-500 shrink-0">
                      <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
                    </svg>
                  )}
                  <span className={`text-[12.5px] font-semibold ${codeEntered ? 'text-emerald-700' : 'text-gray-600'}`}>
                    {codeEntered ? 'We\'ll check your code when you submit' : 'Enter the access code shared by your coordinator'}
                  </span>
                </div>
                <input
                  type="text"
                  value={accessCode}
                  onChange={e => setAccessCode(e.target.value)}
                  placeholder="Access code"
                  autoComplete="off"
                  spellCheck={false}
                  className={`w-full rounded-xl border px-4 py-3 text-gray-900 placeholder:text-stone-300 text-[15px] font-mono transition-all focus:outline-none focus:ring-2 ${
                    codeEntered
                      ? 'border-emerald-300 bg-white focus:border-emerald-400 focus:ring-emerald-200/50'
                      : 'border-stone-200 bg-white focus:border-dc focus:ring-dc/10'
                  }`}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={busy || photoUploading || !codeEntered}
              className="w-full bg-gold hover:bg-gold-dark cursor-pointer text-stone-950 font-semibold py-4 rounded-full text-[14px] tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-md shadow-gold/20"
            >
              {busy ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                  </svg>
                  {statusLabel}
                </>
              ) : (
                <>
                  {statusLabel}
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
