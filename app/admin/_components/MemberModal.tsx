'use client';

import { useState } from 'react';
import { dataLayer, type Member, type Training } from '@/lib/data';
import { FieldRow, inputCls } from './shared';
import { STATUSES, MARITAL_OPTIONS, DEPT_OPTIONS, GENOTYPE_OPTIONS, BLOOD_GROUP_OPTIONS } from '../_lib';
import { MONTH_OPTIONS, daysInMonth, parseDob, buildDob } from '@/lib/dob';
import { PhotoUpload } from '../../_components/PhotoUpload';

const TRAINING_OPTIONS: Training[] = ['DCA', 'DLI', 'Encounter'];

function TrainingsToggle({
  value,
  onChange,
}: {
  value: Training[];
  onChange: (value: Training[]) => void;
}) {
  function toggle(t: Training) {
    onChange(value.includes(t) ? value.filter(v => v !== t) : [...value, t]);
  }
  return (
    <div className="grid grid-cols-3 gap-2">
      {TRAINING_OPTIONS.map(t => {
        const selected = value.includes(t);
        return (
          <button
            key={t}
            type="button"
            onClick={() => toggle(t)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium text-center transition-all cursor-pointer ${
              selected ? 'border-gold bg-gold/8 text-gold-dark' : 'border-stone-200 text-stone-500 hover:border-stone-300'
            }`}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

type Props = {
  mode: 'add' | 'edit';
  member?: Member;
  onClose: () => void;
  onSave: (member: Member) => void;
};

export function MemberModal({ mode, member, onClose, onSave }: Props) {
  const [fullName,    setFullName]    = useState(member?.full_name      ?? '');
  const [phone,       setPhone]       = useState(member?.phone          ?? '');
  const [email,       setEmail]       = useState(member?.email          ?? '');
  const initialDob = parseDob(member?.dob);
  const [dobMonth,    setDobMonth]    = useState(initialDob.month);
  const [dobDay,      setDobDay]      = useState(initialDob.day);
  const [marital,     setMarital]     = useState(member?.marital_status ?? 'Single');
  const [anniversary, setAnniversary] = useState(member?.anniversary    ?? '');
  const [area,        setArea]        = useState(member?.area           ?? '');
  const [status,      setStatus]      = useState<Member['status']>(member?.status ?? 'New');
  const [department,  setDepartment]  = useState(member?.department     ?? '');
  const [occupation,  setOccupation]  = useState(member?.occupation     ?? '');
  const [businessName,     setBusinessName]     = useState(member?.business_name     ?? '');
  const [businessServices, setBusinessServices] = useState(member?.business_services ?? '');
  const [trainings,   setTrainings]   = useState<Training[]>(member?.trainings ?? []);
  const [genotype,    setGenotype]    = useState(member?.genotype        ?? '');
  const [bloodGroup,  setBloodGroup]  = useState(member?.blood_group     ?? '');
  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState('');

  const [photoPreview,   setPhotoPreview]   = useState<string | null>(member?.photo_url ?? null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoUrl,       setPhotoUrl]       = useState<string | null>(member?.photo_url ?? null);
  const [photoError,     setPhotoError]     = useState('');

  async function handlePhotoFile(file: File) {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    const localUrl = URL.createObjectURL(file);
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
      setPhotoPreview(member?.photo_url ?? null);
      URL.revokeObjectURL(localUrl);
    } finally {
      setPhotoUploading(false);
    }
  }

  function handleInvalidPhoto(message: string) {
    setPhotoError(message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) { setError('Full name is required.'); return; }
    if (!phone.trim())    { setError('Phone number is required.'); return; }
    if (!email.trim())    { setError('Email address is required.'); return; }
    if (photoUploading)   { setError('Please wait for the photo to finish uploading.'); return; }
    setSaving(true);
    try {
      const data = {
        full_name:      fullName.trim(),
        phone:          phone.trim(),
        email:          email.trim(),
        dob:            buildDob(dobMonth, dobDay) || null,
        marital_status: marital,
        anniversary:    marital === 'Married' ? (anniversary || null) : null,
        area:           area.trim()       || null,
        status,
        department:     department        || null,
        occupation:     occupation.trim() || null,
        business_name:      businessName.trim()     || null,
        business_services:  businessServices.trim() || null,
        trainings,
        genotype:       genotype   || null,
        blood_group:    bloodGroup || null,
        photo_url:      photoUrl   || null,
      };
      const saved = mode === 'edit' && member
        ? await dataLayer.updateMember(member.id, data)
        : await dataLayer.addMember(data);
      onSave(saved);
      onClose();
    } catch {
      setError('Something went wrong. Please try again.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 px-4 py-8 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-xl w-full max-w-lg my-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
          <h3 className="font-serif font-bold text-stone-900 text-lg">
            {mode === 'add' ? 'Add member' : 'Edit member'}
          </h3>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700 transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {error && (
            <div className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <PhotoUpload
            preview={photoPreview}
            uploading={photoUploading}
            uploaded={!!photoUrl}
            photoError={photoError}
            disabled={saving}
            onFile={handlePhotoFile}
            onInvalidFile={handleInvalidPhoto}
            label="Photo"
            required={false}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FieldRow label="Full name" required>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                  autoFocus
                  className={inputCls}
                />
              </FieldRow>
            </div>

            <FieldRow label="Phone / WhatsApp" required>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required className={inputCls} />
            </FieldRow>
            <FieldRow label="Email" required>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputCls} />
            </FieldRow>

            <FieldRow label="Date of birth">
              <div className="flex gap-2">
                <select
                  value={dobMonth}
                  onChange={e => { setDobMonth(e.target.value); setDobDay(''); }}
                  className={inputCls}
                >
                  <option value="">Month</option>
                  {MONTH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <select
                  value={dobDay}
                  onChange={e => setDobDay(e.target.value)}
                  disabled={!dobMonth}
                  className={inputCls}
                >
                  <option value="">Day</option>
                  {Array.from({ length: daysInMonth(dobMonth) }, (_, i) => i + 1).map(d => (
                    <option key={d} value={String(d).padStart(2, '0')}>{d}</option>
                  ))}
                </select>
              </div>
            </FieldRow>
            <FieldRow label="Marital status">
              <select value={marital} onChange={e => setMarital(e.target.value)} className={inputCls}>
                {MARITAL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </FieldRow>

            {marital === 'Married' && (
              <div className="col-span-2">
                <FieldRow label="Wedding anniversary">
                  <input type="date" value={anniversary} onChange={e => setAnniversary(e.target.value)} className={inputCls} />
                </FieldRow>
              </div>
            )}

            <FieldRow label="Status">
              <select value={status} onChange={e => setStatus(e.target.value as Member['status'])} className={inputCls}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FieldRow>
            <FieldRow label="Department">
              <select value={department} onChange={e => setDepartment(e.target.value)} className={inputCls}>
                <option value="">None</option>
                {DEPT_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </FieldRow>

            <div className="col-span-2">
              <FieldRow label="Area / Zone">
                <input type="text" value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. Uyo Central, Ewet Housing…" className={inputCls} />
              </FieldRow>
            </div>
            <div className="col-span-2">
              <FieldRow label="Occupation">
                <input type="text" value={occupation} onChange={e => setOccupation(e.target.value)} placeholder="e.g. Engineer, Teacher, Businessman…" className={inputCls} />
              </FieldRow>
            </div>
            <div className="col-span-2">
              <FieldRow label="Company / organization / business name">
                <input type="text" value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="e.g. Obi Structures Ltd" className={inputCls} />
              </FieldRow>
            </div>
            <div className="col-span-2">
              <FieldRow label="Services or products offered">
                <textarea rows={2} value={businessServices} onChange={e => setBusinessServices(e.target.value)} placeholder="e.g. Building design, structural consulting…" className={`${inputCls} resize-none`} />
              </FieldRow>
            </div>
            <div className="col-span-2">
              <FieldRow label="Trainings completed">
                <TrainingsToggle value={trainings} onChange={setTrainings} />
              </FieldRow>
            </div>
            <FieldRow label="Genotype">
              <select value={genotype} onChange={e => setGenotype(e.target.value)} className={inputCls}>
                <option value="">None</option>
                {GENOTYPE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </FieldRow>
            <FieldRow label="Blood group">
              <select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)} className={inputCls}>
                <option value="">None</option>
                {BLOOD_GROUP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </FieldRow>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-100 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-gold cursor-pointer hover:bg-gold-dark text-stone-950 font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : mode === 'add' ? 'Add to register' : 'Save changes'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
