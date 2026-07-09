'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Training } from '@/lib/data';
import { MONTH_OPTIONS, daysInMonth, buildDob } from '@/lib/dob';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

const REQUIRED_CODE = 'authenticmendcuyo2026';
const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
const DEPT_OPTIONS = ['Ushering', 'Media', 'Finance', 'Sanctuary', 'Sound/Tech', 'Missions', 'Facility', 'Choir', 'Follow-up', 'Intercessory', 'Greeters', 'Other'];
const GENOTYPE_OPTIONS = ['AA', 'AS', 'SS', 'AC', 'SC', 'CC'];
const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const TRAINING_OPTIONS: { value: Training; label: string }[] = [
  { value: 'DCA', label: 'DCA' },
  { value: 'DLI', label: 'DLI' },
  { value: 'Encounter', label: 'Encounter' },
];

// ─── Primitive components ─────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-1">*</span>}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-300 text-[15px] transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 disabled:bg-stone-50"
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { placeholder?: string }) {
  const { placeholder, children, ...rest } = props;
  return (
    <div className="relative">
      <select
        {...rest}
        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 text-[15px] transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 appearance-none"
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
      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-300 text-[15px] transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 resize-none"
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
                ? 'border-dc bg-dc text-white shadow-sm shadow-dc/20'
                : 'border-stone-200 bg-white text-stone-500 hover:border-stone-300'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-stone-100 overflow-hidden">
      <div className="bg-stone-50 px-5 py-3 border-b border-stone-100">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">{title}</span>
      </div>
      <div className="bg-white p-5 space-y-4">{children}</div>
    </div>
  );
}

// ─── Photo upload ─────────────────────────────────────────────────────────────

function PhotoUpload({
  preview,
  uploading,
  photoError,
  uploaded,
  disabled,
  onFile,
  onInvalidFile,
}: {
  preview: string | null;
  uploading: boolean;
  photoError: string;
  uploaded: boolean;
  disabled: boolean;
  onFile: (file: File) => void;
  onInvalidFile: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      onInvalidFile('Please choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onInvalidFile('That photo is too large — please choose one under 5 MB.');
      return;
    }
    onFile(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasError = !!photoError && !preview;
  const clickable = !disabled && !uploading;

  return (
    <div className="rounded-2xl border border-stone-100 overflow-hidden">
      <div className="bg-stone-50 px-5 py-3 border-b border-stone-100">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
          Your photo <span className="text-red-400 ml-0.5">*</span>
        </span>
      </div>
      <div className="bg-white p-6 flex flex-col items-center gap-4">
        <div
          role="button"
          tabIndex={clickable ? 0 : -1}
          aria-label="Upload your photo"
          onClick={() => clickable && inputRef.current?.click()}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && clickable) inputRef.current?.click(); }}
          onDragOver={e => { e.preventDefault(); if (clickable) setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={clickable ? onDrop : undefined}
          className={`relative w-32 h-32 rounded-full group outline-none focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 transition-transform ${isDragging ? 'scale-105' : ''} ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
        >
          {preview ? (
            <>
              <Image
                src={preview}
                alt="Your photo preview"
                fill
                className="rounded-full object-cover"
                unoptimized
              />
              {/* Ring — amber when fully uploaded, muted while uploading */}
              <div className={`absolute inset-0 rounded-full ring-4 ring-offset-2 ring-offset-white transition-colors ${uploaded ? 'ring-amber-400' : 'ring-stone-300'}`} />
              {/* Upload spinner overlay */}
              {uploading && (
                <div className="absolute inset-0 rounded-full bg-stone-900/50 flex items-center justify-center">
                  <svg className="animate-spin w-7 h-7 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                  </svg>
                </div>
              )}
              {/* Hover-to-change overlay (only when not uploading) */}
              {!uploading && (
                <div className="absolute inset-0 rounded-full bg-stone-900/0 group-hover:bg-stone-900/35 transition-colors flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
                  </svg>
                </div>
              )}
            </>
          ) : (
            <div className={`w-full h-full rounded-full border-2 border-dashed flex flex-col items-center justify-center gap-1.5 transition-all ${
              hasError
                ? 'border-red-300 bg-red-50'
                : isDragging
                ? 'border-dc bg-dc/5 scale-105'
                : 'border-stone-200 bg-stone-50 group-hover:border-stone-300 group-hover:bg-stone-100'
            }`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.25} className={`w-9 h-9 transition-colors ${hasError ? 'text-red-300' : 'text-stone-300 group-hover:text-stone-400'}`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            disabled={!clickable}
            onClick={() => clickable && inputRef.current?.click()}
            className="text-sm font-semibold text-dc hover:text-dc-dark transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:underline"
          >
            {uploading ? 'Uploading…' : preview ? 'Change photo' : 'Upload your photo'}
          </button>
          <p className={`text-xs mt-0.5 ${hasError ? 'text-red-500 font-medium' : 'text-stone-400'}`}>
            {hasError
              ? photoError
              : uploading
              ? 'Saving your photo…'
              : uploaded
              ? 'Photo saved ✓'
              : <>JPEG, PNG or WebP · <span className="font-semibold text-stone-500">max 5 MB</span> · required</>}
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={e => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>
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
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-stone-950">

      {/* Background */}
      <Image
        src="/authentic2.jpg"
        alt=""
        fill
        priority
        className="object-cover object-center opacity-25"
      />
      <div className="absolute inset-0 bg-linear-to-b from-stone-950/70 via-stone-950/60 to-stone-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_38%,rgba(245,158,11,0.16),transparent_68%)]" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-6 py-20 flex flex-col items-center text-center">

        {/* Photo ring */}
        <div className="relative mb-8 motion-safe:animate-[scaleIn_0.55s_cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute -inset-2 rounded-full border border-amber-400/20 motion-safe:animate-ping [animation-duration:2.8s]" />
          {photoPreview ? (
            <div className="relative w-28 h-28 rounded-full overflow-hidden ring-4 ring-amber-400/70 ring-offset-4 ring-offset-stone-950 shadow-xl shadow-black/40">
              <Image src={photoPreview} alt={name} fill className="object-cover" unoptimized />
            </div>
          ) : (
            <div className="w-28 h-28 rounded-full ring-4 ring-amber-400/50 ring-offset-4 ring-offset-stone-950 bg-amber-500/10 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10 text-amber-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
          )}
        </div>

        {/* Text */}
        <div className="motion-safe:animate-[fadeUp_0.55s_ease-out_0.2s_backwards]">
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-amber-400/80 mb-5">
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
            className="w-full bg-white text-stone-900 font-semibold py-3.5 rounded-xl text-sm tracking-wide transition-colors hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950"
          >
            Register another brother
          </button>
          <Link
            href="/"
            className="w-full border border-white/12 hover:border-white/25 text-white/60 hover:text-white/90 font-medium py-3.5 rounded-xl text-sm transition-colors text-center"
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

  const codeValid = accessCode === REQUIRED_CODE;
  const busy = formState === 'submitting';

  async function handlePhotoFile(file: File) {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    const localUrl = URL.createObjectURL(file);
    setPhotoFile(file);
    setPhotoPreview(localUrl);
    setPhotoError('');
    setPhotoUrl(null);
    setPhotoUploading(true);
    try {
      const url = await dataLayer.uploadMemberPhoto(file);
      setPhotoUrl(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Photo upload failed. Please try again.';
      setPhotoError(msg);
      setPhotoPreview(null);
      setPhotoFile(null);
      URL.revokeObjectURL(localUrl);
    } finally {
      setPhotoUploading(false);
    }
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
    if (!codeValid) return;

    if (photoUploading) {
      setError('Please wait for your photo to finish uploading.');
      return;
    }
    if (!photoUrl) {
      setPhotoError('Please upload a clear photo of yourself.');
      return;
    }

    setError('');
    setPhotoError('');
    setFormState('submitting');
    const data = new FormData(e.currentTarget);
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
      photoUrl,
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

  const statusLabel = formState === 'submitting' ? 'Submitting…' : 'Join Authentic Men';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Left panel — branding ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex lg:w-[42%] xl:w-[38%] bg-stone-950 flex-col justify-between p-12 xl:p-14 sticky top-0 h-screen overflow-hidden">

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Image src="/authentic2.jpg" alt="" fill className="object-cover opacity-[0.07]" />
          <div className="absolute inset-0 bg-linear-to-b from-stone-950/80 via-stone-950/70 to-stone-950" />
        </div>
        <div className="absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-amber-500/20 to-transparent" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl" />
        <div className="absolute -bottom-20 -right-12 w-52 h-52 rounded-full bg-dc/6 blur-3xl" />

        {/* Logo */}
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-white/8 ring-1 ring-white/10 flex items-center justify-center transition-colors group-hover:bg-white/12">
              <Image src="/dclogo.png" alt="Dominion City" width={24} height={24} className="object-contain" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 leading-none mb-0.5">Dominion City Uyo</p>
              <span className="text-sm font-serif font-bold text-white leading-none">Authentic Men</span>
            </div>
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative flex-1 flex flex-col justify-center py-16">
          <div className="font-serif text-[8.5rem] xl:text-[10rem] font-bold leading-none text-white/4 select-none mb-6 -ml-2">
            27
          </div>
          <div className="-mt-20 relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-500/70 mb-5">Proverbs 27:17</p>
            <h1 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-[1.22] mb-6">
              Iron sharpens iron,<br />
              and one man<br />
              sharpens another.
            </h1>
            <p className="text-stone-400 text-[13.5px] leading-relaxed max-w-xs">
              Add your name to the official Authentic Men register. Your leaders want to know
              who you are and walk this journey with you.
            </p>
          </div>
        </div>

        {/* Trust signals */}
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

      {/* ── Right panel — form ────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col bg-[#fafaf9]">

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

        {/* Form area */}
        <div className="flex-1 w-full max-w-xl mx-auto px-5 sm:px-8 py-9 sm:py-12">

          {/* Page heading */}
          <div className="mb-7">
            <p className="text-[10px] font-bold uppercase tracking-widest text-dc mb-2">Member registration</p>
            <h2 className="text-[1.85rem] font-serif font-bold text-stone-900 leading-tight">
              Your details
            </h2>
            <p className="text-stone-400 text-[13px] mt-1">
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

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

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
            <SectionCard title="Contact">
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
            </SectionCard>

            {/* ── Personal ── */}
            <SectionCard title="Personal">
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
                      className="flex-1 min-w-0 h-12.5 rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 text-[15px] transition-all focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/10 disabled:opacity-50 disabled:bg-stone-50"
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
            </SectionCard>

            {/* ── Church ── */}
            <SectionCard title="Church">
              <div>
                <FieldLabel>Dominion City trainings completed</FieldLabel>
                <p className="text-stone-400 text-[12px] mb-3 -mt-1">Select any that apply — it&rsquo;s fine if you haven&rsquo;t done any yet.</p>
                <TrainingsField value={trainings} onChange={setTrainings} disabled={busy} />
              </div>
              <div>
                <FieldLabel>Department in church</FieldLabel>
                <Select name="department" placeholder="Select…" disabled={busy}>
                  {DEPT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </Select>
              </div>
            </SectionCard>

            {/* ── Work ── */}
            <SectionCard title="Work & Business">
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
            </SectionCard>

            {/* ── Access code ── */}
            <div className={`rounded-2xl border overflow-hidden transition-colors ${codeValid ? 'border-emerald-200' : 'border-stone-100'}`}>
              <div className={`px-5 py-3 border-b transition-colors ${codeValid ? 'bg-emerald-50 border-emerald-100' : 'bg-stone-50 border-stone-100'}`}>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">Access code</span>
              </div>
              <div className={`p-5 transition-colors ${codeValid ? 'bg-emerald-50/30' : 'bg-white'}`}>
                <div className="flex items-center gap-2 mb-3">
                  {codeValid ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-emerald-500 shrink-0">
                      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-400 shrink-0">
                      <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
                    </svg>
                  )}
                  <span className={`text-[12.5px] font-semibold ${codeValid ? 'text-emerald-700' : 'text-stone-500'}`}>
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
                  className={`w-full rounded-xl border px-4 py-3 text-stone-900 placeholder:text-stone-300 text-[15px] font-mono transition-all focus:outline-none focus:ring-2 ${
                    codeValid
                      ? 'border-emerald-300 bg-white focus:border-emerald-400 focus:ring-emerald-200/50'
                      : 'border-stone-200 bg-white focus:border-dc focus:ring-dc/10'
                  }`}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={busy || photoUploading || !codeValid}
              className="w-full bg-dc hover:bg-dc-dark cursor-pointer text-white font-semibold py-4 rounded-xl text-[14px] tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-md shadow-dc/15"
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
