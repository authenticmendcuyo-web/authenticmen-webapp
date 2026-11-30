'use server';

import { createHash, timingSafeEqual } from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { CreateAdminInput, RegisterInput, Training } from './types';

// ── Public registration gate ────────────────────────────────────────────────────
//
// The access code lives only in the server env (REGISTRATION_ACCESS_CODE), never
// in the client bundle. Server Actions are plain POST endpoints, so every public
// action checks it itself. If the env var is missing, registration is closed
// (fail closed) rather than open to anyone.

function isValidAccessCode(code: unknown): boolean {
  const expected = process.env.REGISTRATION_ACCESS_CODE;
  if (!expected || typeof code !== 'string' || !code) return false;
  // Compare fixed-length hashes so the comparison time doesn't leak the code.
  const a = createHash('sha256').update(code.trim()).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

const WRONG_CODE = 'That access code isn\'t right. Please check with your coordinator.';

const MARITAL = ['Single', 'Married', 'Divorced', 'Widowed'];
const DEPARTMENTS = ['Ushering', 'Media', 'Finance', 'Sanctuary', 'Sound/Tech', 'Missions', 'Facility', 'Choir', 'Follow-up', 'Intercessory', 'Greeters', 'Other'];
const GENOTYPES = ['AA', 'AS', 'SS', 'AC', 'SC', 'CC'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const TRAININGS: Training[] = ['DCA', 'DLI', 'Encounter'];

/** Trimmed string, or null when empty; undefined means "too long" (reject). */
function text(value: unknown, max: number): string | null | undefined {
  if (value == null) return null;
  if (typeof value !== 'string') return undefined;
  const t = value.trim();
  if (!t) return null;
  return t.length <= max ? t : undefined;
}

function oneOf(value: unknown, allowed: readonly string[]): string | null | undefined {
  if (value == null || value === '') return null;
  return typeof value === 'string' && allowed.includes(value) ? value : undefined;
}

/** Only accept photo URLs that point at our own public member-photos bucket. */
function isOwnPhotoUrl(url: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !!base && url.startsWith(`${base}/storage/v1/object/public/member-photos/`);
}

export async function registerMemberAction(
  input: RegisterInput
): Promise<{ ok: boolean; error?: string }> {
  if (input.website) return { ok: true }; // honeypot — silently no-op
  if (!isValidAccessCode(input.accessCode)) return { ok: false, error: WRONG_CODE };

  const fullName = text(input.fullName, 120);
  const phone = text(input.phone, 30);
  if (!fullName) return { ok: false, error: 'Full name is required.' };
  if (!phone) return { ok: false, error: 'Phone number is required.' };
  if (!/^[+\d][\d\s()-]{6,}$/.test(phone)) return { ok: false, error: 'Please enter a valid phone number.' };

  const email = text(input.email, 254);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const dob = text(input.dob, 10);
  const anniversary = text(input.anniversary, 10);
  const isDate = (d: string | null | undefined) => d == null || /^\d{4}-\d{2}-\d{2}$/.test(d);

  const maritalStatus = oneOf(input.maritalStatus, MARITAL);
  const department = oneOf(input.department, DEPARTMENTS);
  const genotype = oneOf(input.genotype, GENOTYPES);
  const bloodGroup = oneOf(input.bloodGroup, BLOOD_GROUPS);
  const area = text(input.area, 120);
  const occupation = text(input.occupation, 120);
  const businessName = text(input.businessName, 160);
  const businessServices = text(input.businessServices, 1000);
  const photoUrl = text(input.photoUrl, 500);
  const trainings = input.trainings ?? [];

  if (
    email === undefined || !isDate(dob) || !isDate(anniversary) ||
    maritalStatus === undefined || department === undefined ||
    genotype === undefined || bloodGroup === undefined ||
    area === undefined || occupation === undefined ||
    businessName === undefined || businessServices === undefined ||
    photoUrl === undefined || (photoUrl && !isOwnPhotoUrl(photoUrl)) ||
    !Array.isArray(trainings) || !trainings.every(t => TRAININGS.includes(t))
  ) {
    return { ok: false, error: 'Some details look invalid. Please check the form and try again.' };
  }

  const { error } = await supabaseAdmin.from('members').insert({
    full_name: fullName,
    phone,
    email,
    dob,
    marital_status: maritalStatus || 'Single',
    anniversary: maritalStatus === 'Married' ? anniversary : null,
    area,
    occupation,
    business_name: businessName,
    business_services: businessServices,
    department,
    genotype,
    blood_group: bloodGroup,
    photo_url: photoUrl,
    status: 'New',
    source: 'self',
    trainings: [...new Set(trainings)],
  });

  if (error) {
    console.error('registerMemberAction insert failed:', error.message);
    return { ok: false, error: 'Something went wrong. Please try again.' };
  }
  return { ok: true };
}

// ── Member photo upload — service-role ───────────────────────────────────────────
//
// Two legitimate callers: the public registration form (proves itself with the
// access code) and signed-in coordinators/super_admins editing a member in the
// admin (prove themselves with their access token). Anyone else is refused.

const PHOTO_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

async function isMemberEditor(token: unknown): Promise<boolean> {
  if (typeof token !== 'string' || !token) return false;
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return false;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  return profile?.role === 'coordinator' || profile?.role === 'super_admin';
}

export async function uploadMemberPhotoAction(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  if (!isValidAccessCode(formData.get('accessCode')) && !(await isMemberEditor(formData.get('callerToken')))) {
    return { error: WRONG_CODE };
  }

  const file = formData.get('file');
  if (!(file instanceof File) || !file.size) return { error: 'No file provided.' };
  if (file.size > 5 * 1024 * 1024) return { error: 'Photo must be under 5 MB.' };
  const ext = PHOTO_TYPES[file.type];
  if (!ext) return { error: 'Please choose a JPEG, PNG or WebP image.' };

  const path = `${crypto.randomUUID()}.${ext}`;

  const bytes = await file.arrayBuffer();
  const { error: upErr } = await supabaseAdmin.storage
    .from('member-photos')
    .upload(path, bytes, { contentType: file.type, upsert: false });

  if (upErr) {
    console.error('uploadMemberPhotoAction failed:', upErr.message);
    return { error: 'Photo upload failed. Please try again.' };
  }

  const { data } = supabaseAdmin.storage.from('member-photos').getPublicUrl(path);
  return { url: data.publicUrl };
}

// ── Admin management — service-role admin API, server-only ──────────────────────
//
// These actions use the service-role key, which bypasses RLS. Since Next.js
// Server Actions are reachable as plain POST endpoints (the UI's role gating
// is convenience only, per CLAUDE.md §14), every action here must
// independently verify the caller is a super_admin using their own access
// token — never trust a client-supplied role.

async function requireSuperAdmin(callerToken: string) {
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(callerToken);
  if (error || !user) return null;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  return profile?.role === 'super_admin' ? user : null;
}

export async function createAdminAction(
  input: CreateAdminInput,
  callerToken: string
): Promise<{ ok: boolean; error?: string }> {
  if (!(await requireSuperAdmin(callerToken))) {
    return { ok: false, error: 'Not authorized.' };
  }

  const email = input.email.trim().toLowerCase();
  if (!input.firstName.trim()) return { ok: false, error: 'First name is required.' };
  if (!email) return { ok: false, error: 'Email address is required.' };

  const full_name = [input.firstName.trim(), input.lastName?.trim()].filter(Boolean).join(' ');

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${siteUrl}/accept-invite`,
  });
  if (error) {
    if (error.message.toLowerCase().includes('already')) {
      return { ok: false, error: 'An admin with this email already exists.' };
    }
    console.error('createAdminAction invite failed:', error.message);
    return { ok: false, error: error.message || 'Something went wrong. Please try again.' };
  }

  const userId = data.user?.id;
  if (!userId) return { ok: false, error: 'Something went wrong. Please try again.' };

  const { error: profileErr } = await supabaseAdmin
    .from('profiles')
    .update({ full_name, role: input.role })
    .eq('id', userId);

  if (profileErr) {
    console.error('createAdminAction profile update failed:', profileErr.message);
    return { ok: false, error: 'Admin invited, but role assignment failed — please set it manually.' };
  }

  return { ok: true };
}

export async function deleteAdminAction(id: string, callerToken: string): Promise<void> {
  if (!(await requireSuperAdmin(callerToken))) {
    throw new Error('Not authorized.');
  }
  const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
  if (error) {
    console.error('deleteAdminAction failed:', error.message);
    throw new Error('Failed to delete admin.');
  }
}
