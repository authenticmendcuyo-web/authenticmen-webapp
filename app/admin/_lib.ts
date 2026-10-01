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
    'Marital Status', 'Date of Birth', 'Genotype', 'Blood Group',
    'Occupation', 'Business/Company', 'Services/Products',
    'Department', 'Trainings', 'Source', 'Notes',
  ];
  const rows = members.map(m => [
    m.full_name, m.phone, m.email ?? '', m.area ?? '', m.status,
    m.date_joined, m.marital_status, m.dob ? fmtDobMonthDay(m.dob) : '',
    m.genotype ?? '', m.blood_group ?? '',
    m.occupation ?? '', m.business_name ?? '', m.business_services ?? '',
    m.department ?? '', m.trainings.join('; '), m.source, m.notes ?? '',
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

// ── Attendance PDF export ────────────────────────────────────────────────────────

export async function exportAttendancePDF(
  session: { name: string; date: string },
  rows: { member: Member; status: AttendanceStatus }[],
) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF({ orientation: 'landscape' });
  const present = rows.filter(r => r.status === 'present').length;
  const excused = rows.filter(r => r.status === 'excused').length;
  const absent  = rows.filter(r => r.status === 'absent').length;
  const pct     = rows.length ? Math.round((present / rows.length) * 100) : 0;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(28, 25, 23); // stone-900
  doc.text('Authentic Men — Attendance', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 113, 108); // stone-500
  doc.text(session.name, 14, 25);
  doc.text(fmtDate(session.date), 14, 31);

  doc.setFontSize(10);
  doc.text(
    `Present: ${present}    Excused: ${excused}    Absent: ${absent}    Attendance: ${pct}%`,
    14, 38,
  );

  autoTable(doc, {
    startY: 44,
    head: [['#', 'Member', 'Email', 'Area', 'Status', 'Joined', 'Attendance']],
    body: rows.map((r, i) => [
      String(i + 1),
      r.member.full_name,
      r.member.email ?? '—',
      r.member.area ?? '—',
      r.member.status,
      fmtDate(r.member.date_joined),
      ATTENDANCE_STATUS_CFG[r.status].label,
    ]),
    styles: { fontSize: 9, cellPadding: 2.5 },
    headStyles: { fillColor: [28, 25, 23], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [250, 250, 249] }, // stone-50
    columnStyles: { 0: { cellWidth: 10 } },
    margin: { left: 14, right: 14 },
  });

  doc.save(`attendance-${session.date}.pdf`);
}

// ── Contributions PDF export ───────────────────────────────────────────────────
// jsPDF's built-in Helvetica font can't render the ₦ glyph, so PDFs use "NGN".

const pdfNaira = (n: number) => 'NGN ' + n.toLocaleString('en-NG');

const PDF_TABLE_STYLE = {
  styles: { fontSize: 9, cellPadding: 2.5 },
  headStyles: { fillColor: [28, 25, 23] as [number, number, number], textColor: [255, 255, 255] as [number, number, number] },
  alternateRowStyles: { fillColor: [250, 250, 249] as [number, number, number] }, // stone-50
  columnStyles: { 0: { cellWidth: 10 } },
  margin: { left: 14, right: 14 },
};

export async function exportEventContributionsPDF(
  event: { name: string; type: ContributionEventType; date: string; total: number },
  rows: { member: Member; amount: number; created_at: string }[],
) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(28, 25, 23);
  doc.text('Authentic Men — Event Contributions', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 113, 108);
  doc.text(`${event.name}  ·  ${EVENT_TYPE_LABELS[event.type]}`, 14, 25);
  doc.text(fmtDate(event.date), 14, 31);
  doc.setFontSize(10);
  doc.text(`Contributors: ${rows.length}    Total raised: ${pdfNaira(event.total)}`, 14, 38);

  autoTable(doc, {
    startY: 44,
    head: [['#', 'Member', 'Phone', 'Occupation', 'Amount', 'Date']],
    body: rows.map((c, i) => [
      String(i + 1),
      c.member.full_name,
      c.member.phone,
      c.member.occupation ?? '—',
      pdfNaira(c.amount),
      fmtDate(c.created_at),
    ]),
    ...PDF_TABLE_STYLE,
  });

  doc.save(`event-contributions-${event.date}.pdf`);
}

export async function exportMonthlyContributionsPDF(
  month: string,
  monthlyAmount: number,
  rows: { member: Member; paid: boolean; contribution: { amount: number; created_at: string } | null }[],
) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const paid = rows.filter(r => r.paid);
  const collected = paid.reduce((sum, r) => sum + (r.contribution?.amount ?? 0), 0);

  const doc = new jsPDF();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(28, 25, 23);
  doc.text('Authentic Men — Monthly Levy', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 113, 108);
  doc.text(`${fmtMonth(month)}  ·  Levy: ${pdfNaira(monthlyAmount)}`, 14, 25);
  doc.setFontSize(10);
  doc.text(`Paid: ${paid.length} of ${rows.length}    Collected: ${pdfNaira(collected)}`, 14, 32);

  autoTable(doc, {
    startY: 38,
    head: [['#', 'Member', 'Area', 'Status', 'Amount', 'Date paid']],
    body: rows.map((r, i) => [
      String(i + 1),
      r.member.full_name,
      r.member.area ?? '—',
      r.paid ? 'Paid' : 'Unpaid',
      r.contribution ? pdfNaira(r.contribution.amount) : '—',
      r.contribution ? fmtDate(r.contribution.created_at) : '—',
    ]),
    ...PDF_TABLE_STYLE,
  });

  doc.save(`monthly-levy-${month}.pdf`);
}

export async function exportFeedbackPDF(
  form: { title: string; meeting_date: string | null },
  responses: { name: string | null; rating: number | null; message: string; created_at: string }[],
) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const rated = responses.filter(r => r.rating != null);
  const avg = rated.length ? rated.reduce((s, r) => s + (r.rating ?? 0), 0) / rated.length : 0;

  const doc = new jsPDF();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(28, 25, 23);
  doc.text('Authentic Men — Meeting Feedback', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(120, 113, 108);
  doc.text(form.title, 14, 25);
  if (form.meeting_date) doc.text(fmtDate(form.meeting_date), 14, 31);

  const summaryY = form.meeting_date ? 38 : 32;
  doc.setFontSize(10);
  doc.text(
    `Responses: ${responses.length}    Average rating: ${rated.length ? `${avg.toFixed(1)} / 5` : '—'}`,
    14, summaryY,
  );

  autoTable(doc, {
    startY: summaryY + 6,
    head: [['#', 'Name', 'Rating', 'Date', 'Feedback']],
    body: responses.map((r, i) => [
      String(i + 1),
      r.name || 'Anonymous',
      r.rating != null ? `${r.rating}/5` : '—',
      fmtDate(r.created_at),
      r.message,
    ]),
    styles: { fontSize: 9, cellPadding: 2.5, valign: 'top' },
    headStyles: { fillColor: [28, 25, 23], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [250, 250, 249] },
    columnStyles: {
      0: { cellWidth: 8 },
      1: { cellWidth: 32 },
      2: { cellWidth: 16 },
      3: { cellWidth: 24 },
      4: { cellWidth: 'auto' },
    },
    margin: { left: 14, right: 14 },
  });

  const slug = form.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'feedback';
  doc.save(`feedback-${slug}-${form.meeting_date ?? TODAY}.pdf`);
}

// ── Celebrations (birthdays & anniversaries) ────────────────────────────────────

export type Celebration = {
  member: Member;
  type: 'birthday' | 'anniversary';
  daysAway: number; // 0 = today
  label: string;    // e.g. "18 Jun"
  date: string;     // 'YYYY-MM-DD' of the next occurrence
};

// Parses month/day directly from the 'YYYY-MM-DD' string (ignoring the stored
// year) so the comparison isn't affected by UTC/local timezone parsing of Date.
function nextOccurrence(dateStr: string, today: Date): { daysAway: number; label: string; date: string } {
  const [, moStr, dayStr] = dateStr.split('-');
  const month = Number(moStr) - 1;
  const day = Number(dayStr);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let next = new Date(today.getFullYear(), month, day);
  if (next < todayMidnight) next = new Date(today.getFullYear() + 1, month, day);
  const daysAway = Math.round((next.getTime() - todayMidnight.getTime()) / 86400000);
  const label = next.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
  const date = `${next.getFullYear()}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { daysAway, label, date };
}

export function celebrationMessage(c: Celebration): string {
  const name = c.member.full_name.split(' ')[0] || c.member.full_name;
  return c.type === 'birthday'
    ? `🎉 Happy birthday, ${name}! The Authentic Men family celebrates you today — wishing you another year of God's grace, strength, and purpose.`
    : `❤️ Happy anniversary, ${name}! The Authentic Men family celebrates your marriage today — wishing you many more years of love and partnership.`;
}

// Starting text for a birthday flyer, from what the man filled in at registration.
// "Engineer. We love and celebrate you, sir."
export function flyerTagline(m: Member): string {
  return `${m.occupation?.trim() || 'Brother, friend and man of God'}. We love and celebrate you, sir.`;
}

export function getCelebrations(members: Member[], windowDays = 7): Celebration[] {
  const today = new Date();
  const items: Celebration[] = [];
  for (const m of members) {
    if (m.dob) {
      const { daysAway, label, date } = nextOccurrence(m.dob, today);
      if (daysAway <= windowDays) items.push({ member: m, type: 'birthday', daysAway, label, date });
    }
    if (m.marital_status === 'Married' && m.anniversary) {
      const { daysAway, label, date } = nextOccurrence(m.anniversary, today);
      if (daysAway <= windowDays) items.push({ member: m, type: 'anniversary', daysAway, label, date });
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

export const MARITAL_OPTIONS    = ['Single', 'Married', 'Divorced', 'Widowed'];
export const DEPT_OPTIONS       = ['Ushering', 'Media', 'Sound/Tech', 'Finance', 'Sanctuary', 'Missions', 'Facility', 'Choir', 'Follow-up', 'Intercessory', 'Greeters', 'Other'];
export const GENOTYPE_OPTIONS: string[]    = ['AA', 'AS', 'SS', 'AC', 'SC', 'CC'];
export const BLOOD_GROUP_OPTIONS: string[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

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
