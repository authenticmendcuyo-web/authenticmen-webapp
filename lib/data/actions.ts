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
    status: 'New',
    source: 'self',
  });

  if (error) {
    console.error('registerMemberAction insert failed:', error.message);
    return { ok: false, error: 'Something went wrong. Please try again.' };
  }
  return { ok: true };
}

// ── Admin management — service-role admin API, server-only ──────────────────────

export async function createAdminAction(
  input: CreateAdminInput
): Promise<{ ok: boolean; error?: string }> {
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
    return { ok: false, error: 'Something went wrong. Please try again.' };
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

export async function deleteAdminAction(id: string): Promise<void> {
  const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
  if (error) {
    console.error('deleteAdminAction failed:', error.message);
    throw new Error('Failed to delete admin.');
  }
}
