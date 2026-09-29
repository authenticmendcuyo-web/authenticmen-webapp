'use client';

import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import type { Member, Role } from '@/lib/data';
import { STATUS_CFG, STATUSES, ROLE_CFG, pageNums } from '../_lib';

// ── Base input class ───────────────────────────────────────────────────────────

// text-base (16px), not text-sm — iOS Safari auto-zooms on focus for any
// input under 16px, which breaks the layout on mobile.
export const inputCls =
  'w-full rounded-lg border border-stone-200 px-4 py-2.5 text-base transition-colors focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 bg-white';

// ── Pill ───────────────────────────────────────────────────────────────────────

export function Pill({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 px-5 py-4">
      <p className="text-xs text-stone-500 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-serif font-bold text-stone-900">{value}</p>
      {sub && <p className="text-xs text-stone-400 mt-0.5">{sub}</p>}
    </div>
  );
}

// ── Status pill (read-only) ───────────────────────────────────────────────────

export function StatusPill({ status }: { status: Member['status'] }) {
  const c = STATUS_CFG[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ${c.pill} ${c.ring}`}>
      {c.label}
    </span>
  );
}

// ── Status select (inline editable) ──────────────────────────────────────────

export function StatusSelect({
  value,
  onChange,
}: {
  value: Member['status'];
  onChange: (s: Member['status']) => void;
}) {
  const c = STATUS_CFG[value];
  return (
    <div className={`relative inline-flex items-center rounded ring-1 ${c.pill} ${c.ring}`}>
      <select
        value={value}
        onChange={e => onChange(e.target.value as Member['status'])}
        className="text-xs font-medium pl-2 pr-6 py-0.5 bg-transparent border-0 cursor-pointer focus:outline-none appearance-none"
      >
        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <svg viewBox="0 0 16 16" fill="currentColor" className="w-2.5 h-2.5 absolute right-1.5 pointer-events-none opacity-60">
        <path fillRule="evenodd" d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

// ── Role pill ─────────────────────────────────────────────────────────────────

export function RolePill({ role }: { role: Role }) {
  const c = ROLE_CFG[role];
  return <Pill className={c.pill}>{c.label}</Pill>;
}

// ── Message button (opens a modal to preview/edit a message before copying) ────

export function MessageButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer bg-stone-100 text-stone-600 hover:bg-stone-200"
    >
      <MessageSquareText className="w-3.5 h-3.5" />
      Message
    </button>
  );
}

// ── Pagination ───────────────────────────────────────────────────────────────

export function Pagination({
  page,
  pageCount,
  onPageChange,
  firstRow,
  lastRow,
  totalCount,
  totalUnfiltered,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  firstRow: number;
  lastRow: number;
  totalCount: number;
  totalUnfiltered?: number;
}) {
  return (
    <div className="px-4 py-2.5 border-t border-stone-100 flex items-center justify-between gap-3">
      <p className="text-xs text-stone-400">
        Showing {firstRow}–{lastRow} of {totalCount}
        {totalUnfiltered != null && totalUnfiltered !== totalCount && ` (filtered from ${totalUnfiltered})`}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="w-7 h-7 flex items-center justify-center rounded-lg border border-stone-100 text-stone-500 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5"><path fillRule="evenodd" d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" /></svg>
        </button>
        {pageNums(page, pageCount).map((n, i) =>
          n === '…' ? (
            <span key={`ellipsis-${i}`} className="w-7 h-7 flex items-center justify-center text-xs text-stone-400">…</span>
          ) : (
            <button
              key={n}
              onClick={() => onPageChange(n as number)}
              className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs transition-colors ${n === page
                ? 'bg-gold text-stone-950 font-semibold'
                : 'border border-stone-100 text-stone-500 hover:bg-stone-50'
                }`}
            >
              {n}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(Math.min(pageCount, page + 1))}
          disabled={page >= pageCount}
          className="w-7 h-7 flex items-center justify-center rounded-lg border border-stone-100 text-stone-500 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5"><path fillRule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
        </button>
      </div>
    </div>
  );
}

// Client-side paging for a list: returns the current page's rows and the
// <Pagination> bar (null when everything fits on one page).
export function usePaged<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * pageSize;
  const rows = items.slice(start, start + pageSize);
  const pager = pageCount > 1 ? (
    <Pagination
      page={safePage}
      pageCount={pageCount}
      onPageChange={setPage}
      firstRow={start + 1}
      lastRow={start + rows.length}
      totalCount={items.length}
    />
  ) : null;
  return { rows, pager };
}

// ── Form field row ────────────────────────────────────────────────────────────

export function FieldRow({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-stone-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}
