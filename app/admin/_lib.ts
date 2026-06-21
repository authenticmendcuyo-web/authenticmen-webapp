import type { Member, Role, ContributionEventType, AttendanceStatus, ProjectStatus } from '@/lib/data';
import { fmtDobMonthDay } from '@/lib/dob';

// ── Date constants (computed once per session) ─────────────────────────────────

export const TODAY      = new Date().toISOString().split('T')[0];
export const THIS_MONTH = TODAY.slice(0, 7);

// ── Initials ───────────────────────────────────────────────────────────────────

export function initials(name: string) {
  return name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
}

// ── Formatters ─────────────────────────────────────────────────────────────────

export function fmt(n: number) {
  return '₦' + n.toLocaleString('en-NG');
}

export function fmtMonth(month: string) {
  const [y, m] = month.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleDateString('en-NG', {
    month: 'long',
    year: 'numeric',
  });
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function monthOptions() {
  const opts: { value: string; label: string }[] = [];
  const d = new Date();
  for (let i = 0; i < 6; i++) {
    const val = d.toISOString().slice(0, 7);
    opts.push({ value: val, label: fmtMonth(val) });
    d.setMonth(d.getMonth() - 1);
  }
  return opts;
}

// ── CSV export ─────────────────────────────────────────────────────────────────

export function exportMembersCSV(members: Member[]) {
  const headers = [
    'Full Name', 'Phone', 'Email', 'Area', 'Status', 'Date Joined',
    'Marital Status', 'Date of Birth', 'Occupation', 'Business/Company',
    'Services/Products', 'Department', 'Trainings', 'Source', 'Notes',
  ];
  const rows = members.map(m => [
    m.full_name, m.phone, m.email ?? '', m.area ?? '', m.status,
    m.date_joined, m.marital_status, m.dob ? fmtDobMonthDay(m.dob) : '', m.occupation ?? '',
    m.business_name ?? '', m.business_services ?? '', m.department ?? '', m.trainings.join('; '), m.source, m.notes ?? '',
  ]);
  const csv = [headers, ...rows]
    .map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `authentic-men-register-${TODAY}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Celebrations (birthdays & anniversaries) ────────────────────────────────────

export type Celebration = {
  member: Member;
  type: 'birthday' | 'anniversary';
  daysAway: number; // 0 = today
  label: string;    // e.g. "18 Jun"
};

// Parses month/day directly from the 'YYYY-MM-DD' string (ignoring the stored
// year) so the comparison isn't affected by UTC/local timezone parsing of Date.
function nextOccurrence(dateStr: string, today: Date): { daysAway: number; label: string } {
  const [, moStr, dayStr] = dateStr.split('-');
  const month = Number(moStr) - 1;
  const day = Number(dayStr);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let next = new Date(today.getFullYear(), month, day);
  if (next < todayMidnight) next = new Date(today.getFullYear() + 1, month, day);
  const daysAway = Math.round((next.getTime() - todayMidnight.getTime()) / 86400000);
  const label = next.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
  return { daysAway, label };
}

export function celebrationMessage(c: Celebration): string {
  const name = c.member.full_name.split(' ')[0] || c.member.full_name;
  return c.type === 'birthday'
    ? `🎉 Happy birthday, ${name}! The Authentic Men family celebrates you today — wishing you another year of God's grace, strength, and purpose.`
    : `❤️ Happy anniversary, ${name}! The Authentic Men family celebrates your marriage today — wishing you many more years of love and partnership.`;
}

export function getCelebrations(members: Member[], windowDays = 7): Celebration[] {
  const today = new Date();
  const items: Celebration[] = [];
  for (const m of members) {
    if (m.dob) {
      const { daysAway, label } = nextOccurrence(m.dob, today);
      if (daysAway <= windowDays) items.push({ member: m, type: 'birthday', daysAway, label });
    }
    if (m.marital_status === 'Married' && m.anniversary) {
      const { daysAway, label } = nextOccurrence(m.anniversary, today);
      if (daysAway <= windowDays) items.push({ member: m, type: 'anniversary', daysAway, label });
    }
  }
  return items.sort((a, b) => a.daysAway - b.daysAway);
}

// ── Pagination ─────────────────────────────────────────────────────────────────

export function pageNums(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  if (current > 3) pages.push('…');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
  if (current < total - 2) pages.push('…');
  pages.push(total);
  return pages;
}

// ── Constants ──────────────────────────────────────────────────────────────────

export const STATUSES = ['Active', 'New', 'Visitor', 'Inactive'] as const;

export const STATUS_CFG: Record<Member['status'], { label: string; pill: string; ring: string }> = {
  Active:   { label: 'Active',   pill: 'bg-emerald-50 text-emerald-700', ring: 'ring-emerald-200' },
  New:      { label: 'New',      pill: 'bg-sky-50 text-sky-700',         ring: 'ring-sky-200' },
  Visitor:  { label: 'Visitor',  pill: 'bg-amber-50 text-amber-700',     ring: 'ring-amber-200' },
  Inactive: { label: 'Inactive', pill: 'bg-stone-100 text-stone-500',    ring: 'ring-stone-200' },
};

export const ROLE_CFG: Record<Role, { label: string; pill: string }> = {
  super_admin: { label: 'Super Admin', pill: 'bg-stone-900 text-white' },
  coordinator: { label: 'Coordinator', pill: 'bg-dc/10 text-dc' },
  viewer:      { label: 'Viewer',      pill: 'bg-stone-100 text-stone-600' },
};

export const EVENT_TYPE_LABELS: Record<ContributionEventType, string> = {
  burial: 'Burial', wedding: 'Wedding', other: 'Other',
};

export const EVENT_TYPE_COLORS: Record<ContributionEventType, string> = {
  burial:  'bg-stone-100 text-stone-700',
  wedding: 'bg-amber-50 text-amber-700',
  other:   'bg-sky-50 text-sky-700',
};

export const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
export const DEPT_OPTIONS    = ['Ushering', 'Media', 'Finance', 'Sanctuary', 'Missions', 'Facility', 'Choir', 'Follow-up', 'Greeters', 'Other'];

export const ATTENDANCE_STATUS_CFG: Record<AttendanceStatus, { label: string; pill: string; ring: string }> = {
  present: { label: 'Present', pill: 'bg-emerald-50 text-emerald-700', ring: 'ring-emerald-200' },
  excused: { label: 'Excused', pill: 'bg-amber-50 text-amber-700',     ring: 'ring-amber-200' },
  absent:  { label: 'Absent',  pill: 'bg-stone-100 text-stone-500',    ring: 'ring-stone-200' },
};

export const PROJECT_STATUS_CFG: Record<ProjectStatus, { label: string; pill: string }> = {
  planning:    { label: 'Planning',    pill: 'bg-stone-100 text-stone-600' },
  in_progress: { label: 'In progress', pill: 'bg-sky-50 text-sky-700' },
  completed:   { label: 'Completed',   pill: 'bg-emerald-50 text-emerald-700' },
};
