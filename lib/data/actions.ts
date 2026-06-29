'use server';

import { supabaseAdmin } from '@/lib/supabase/admin';
import type { CreateAdminInput, RegisterInput } from './types';

export async function registerMemberAction(
  input: RegisterInput
): Promise<{ ok: boolean; error?: string }> {
  if (input.website) return { ok: true }; // honeypot — silently no-op

  const fullName = input.fullName?.trim();
  const phone = input.phone?.trim();
  if (!fullName) return { ok: false, error: 'Full name is required.' };
  if (!phone) return { ok: false, error: 'Phone number is required.' };

  const { error } = await supabaseAdmin.from('members').insert({
    full_name: fullName,
    phone,
    email: input.email?.trim() || null,
    dob: input.dob || null,
    marital_status: input.maritalStatus || 'Single',
    anniversary: input.maritalStatus === 'Married' ? input.anniversary || null : null,
    area: input.area?.trim() || null,
    occupation: input.occupation?.trim() || null,
    business_name: input.businessName?.trim() || null,
    business_services: input.businessServices?.trim() || null,
    department: input.department || null,
    genotype: input.genotype?.trim() || null,
    blood_group: input.bloodGroup?.trim() || null,
    photo_url: input.photoUrl || null,
    status: 'New',
    source: 'self',
    trainings: input.trainings ?? [],
  });

  if (error) {
    console.error('registerMemberAction insert failed:', error.message);
    return { ok: false, error: 'Something went wrong. Please try again.' };
  }
  return { ok: true };
}

// ── Member photo upload — service-role, public users are not authenticated ────────

export async function uploadMemberPhotoAction(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  const file = formData.get('file') as File | null;
  if (!file?.size) return { error: 'No file provided.' };
  if (file.size > 5 * 1024 * 1024) return { error: 'Photo must be under 5 MB.' };
  if (!file.type.startsWith('image/')) return { error: 'File must be an image.' };

  const ext = (file.name.split('.').pop() ?? 'jpg').toLowerCase();
  const path = `${crypto.randomUUID()}.${ext}`;

  const bytes = await file.arrayBuffer();
  const { error: upErr } = await supabaseAdmin.storage
    .from('member-photos')
    .upload(path, bytes, { contentType: file.type, upsert: false });

  if (upErr) {
    console.error('uploadMemberPhotoAction failed:', upErr.message);
    return { error: upErr.message };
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
