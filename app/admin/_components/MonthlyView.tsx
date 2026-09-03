'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { dataLayer, type Role, type MemberMonthlyStatus } from '@/lib/data';
import { Pill, StatCard, FieldRow, inputCls, Pagination } from './shared';
import { fmt, fmtMonth, fmtDate, monthOptions, initials, exportMonthlyContributionsPDF } from '../_lib';

const PAGE_SIZE = 10;

export function MonthlyView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';
  const canEditAmt = role === 'super_admin';

  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [monthlyAmount, setMonthlyAmount] = useState(0);
  const [status, setStatus] = useState<MemberMonthlyStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAmt, setEditingAmt] = useState(false);
  const [newAmt, setNewAmt] = useState('');
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [showPayModal, setShowPayModal] = useState<{ memberId: string; name: string } | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    const [amt, stat] = await Promise.all([
      dataLayer.getMonthlyAmount(),
      dataLayer.getMonthlyStatus(month),
    ]);
    setMonthlyAmount(amt);
    setStatus(stat);
    setLoading(false);
  }, [month]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [month]);

  async function handleSaveAmt() {
    const n = Number(newAmt);
    if (!n || n <= 0) return;
    await dataLayer.setMonthlyAmount(n);
    setMonthlyAmount(n);
    setEditingAmt(false);
  }

  async function handleMarkPaid() {
    if (!showPayModal) return;
    const n = Number(payAmount);
    if (!n || n <= 0) return;
    setMarkingId(showPayModal.memberId);
    await dataLayer.recordMonthlyPayment(showPayModal.memberId, month, n, payNotes || undefined);
    setShowPayModal(null);
    setMarkingId(null);
    await load();
  }

  async function handleUndo(contributionId: string) {
    await dataLayer.deleteContribution(contributionId);
    await load();
  }

  const paid = status.filter(s => s.paid);
  const unpaid = status.filter(s => !s.paid);
  const totalCollected = paid.reduce((sum, s) => sum + (s.contribution?.amount ?? 0), 0);
  const totalOutstanding = unpaid.length * monthlyAmount;
  const paidPct = status.length ? Math.round((paid.length / status.length) * 100) : 0;

  const pageCount = Math.max(1, Math.ceil(status.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = useMemo(
    () => status.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [status, safePage],
  );
  const firstRow = status.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const lastRow = Math.min(safePage * PAGE_SIZE, status.length);

  return (
    <div>
      {/* ── Controls bar ──────────────────────────────────── */}
      <div className="bg-white border border-stone-100 rounded-xl px-5 py-4 flex flex-wrap items-center gap-4 mb-6">
        {/* Month picker */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">Period</span>
          <select
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="rounded-lg border border-stone-100 bg-stone-50 px-3 py-1.5 text-sm text-stone-800 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all"
          >
            {monthOptions().map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="w-px h-5 bg-stone-100 hidden sm:block" />

        {/* Levy amount */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">Levy</span>
          {editingAmt ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-stone-500">₦</span>
              <input
                type="number"
                value={newAmt}
                onChange={e => setNewAmt(e.target.value)}
                className="w-28 rounded-lg border border-stone-100 bg-stone-50 px-3 py-1.5 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
                autoFocus
              />
              <button onClick={handleSaveAmt} className="text-sm font-semibold text-gold-dark hover:text-gold cursor-pointer transition-colors">Save</button>
              <button onClick={() => setEditingAmt(false)} className="text-sm text-stone-400 hover:text-stone-600 cursor-pointer transition-colors">Cancel</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-stone-800">{fmt(monthlyAmount)}</span>
              {canEditAmt && (
                <button
                  onClick={() => { setNewAmt(String(monthlyAmount)); setEditingAmt(true); }}
                  className="text-xs text-stone-400 hover:text-stone-700 underline underline-offset-2 cursor-pointer transition-colors"
                >
                  Edit
                </button>
              )}
            </div>
          )}
        </div>

        {/* Export PDF */}
        <button
          onClick={() => exportMonthlyContributionsPDF(month, monthlyAmount, status)}
          disabled={status.length === 0}
          className="ml-auto inline-flex items-center gap-1.5 text-sm border border-stone-200 hover:bg-stone-50 text-stone-600 px-3 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-400">
            <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
            <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
          </svg>
          Export PDF
        </button>
      </div>

      {/* ── Stats ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <StatCard label="Members tracked" value={String(status.length)} />
        <StatCard label="Paid" value={`${paid.length} / ${status.length}`} />
        <StatCard label="Collected" value={fmt(totalCollected)} sub={fmtMonth(month)} />
        <StatCard label="Outstanding" value={fmt(totalOutstanding)} sub={`${unpaid.length} member${unpaid.length !== 1 ? 's' : ''}`} />
      </div>

      {/* ── Progress bar ──────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 px-5 py-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-stone-500">
            {paid.length} of {status.length} men paid for {fmtMonth(month)}
          </span>
          <span className="text-xs font-semibold text-stone-700">{paidPct}%</span>
        </div>
        <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${paidPct}%` }}
          />
        </div>
        {unpaid.length > 0 && (
          <p className="text-[10px] text-stone-400 mt-2">
            {unpaid.length} member{unpaid.length !== 1 ? 's' : ''} outstanding
          </p>
        )}
      </div>

      {/* ── Table ─────────────────────────────────────────── */}
      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Member</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden sm:table-cell">Area</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden md:table-cell">Amount</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden md:table-cell">Date paid</th>
                  {canWrite && <th className="px-4 py-3" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {pageRows.map(({ member, paid: isPaid, contribution }) => (
                  <tr key={member.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center shrink-0">
                          <span className="text-white text-[10px] font-bold">{initials(member.full_name)}</span>
                        </div> */}
                        <div>
                          <p className="font-medium text-stone-900">{member.full_name}</p>
                          <p className="text-xs text-stone-400">{member.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone-500 hidden sm:table-cell">{member.area ?? '—'}</td>
                    <td className="px-4 py-3">
                      {isPaid ? (
                        <Pill className="bg-emerald-50 text-emerald-700 ring-emerald-100">
                          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                            <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z" clipRule="evenodd" />
                          </svg>
                          Paid
                        </Pill>
                      ) : (
                        <Pill className="bg-amber-50 text-amber-700 ring-amber-100">
                          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                            <path fillRule="evenodd" d="M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14Zm.75-10.25a.75.75 0 0 0-1.5 0v3.5c0 .414.336.75.75.75h2a.75.75 0 0 0 0-1.5h-1.25v-2.75Z" clipRule="evenodd" />
                          </svg>
                          Unpaid
                        </Pill>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-700 font-medium hidden md:table-cell">
                      {contribution ? fmt(contribution.amount) : <span className="text-stone-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-stone-400 text-xs hidden md:table-cell">
                      {contribution ? fmtDate(contribution.created_at) : <span className="text-stone-300">—</span>}
                    </td>
                    {canWrite && (
                      <td className="px-4 py-3 text-right">
                        {isPaid ? (
                          <button
                            onClick={() => contribution && handleUndo(contribution.id)}
                            disabled={markingId === member.id}
                            className="text-xs text-stone-300 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            Undo
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setPayAmount(String(monthlyAmount));
                              setPayNotes('');
                              setShowPayModal({ memberId: member.id, name: member.full_name });
                            }}
                            disabled={markingId === member.id}
                            className="text-xs font-semibold bg-gold hover:bg-gold-dark text-stone-950 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            Mark paid
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={safePage}
            pageCount={pageCount}
            onPageChange={setPage}
            firstRow={firstRow}
            lastRow={lastRow}
            totalCount={status.length}
          />
        </div>
      )}

      {/* ── Pay modal ─────────────────────────────────────── */}
      {showPayModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowPayModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">Record payment</h3>
              <p className="text-sm text-stone-400 mt-0.5">{showPayModal.name} · {fmtMonth(month)}</p>
            </div>
            <div className="space-y-4">
              <FieldRow label="Amount (₦)">
                <input
                  type="number"
                  value={payAmount}
                  onChange={e => setPayAmount(e.target.value)}
                  className={inputCls}
                  autoFocus
                />
              </FieldRow>
              <FieldRow label="Notes (optional)">
                <input
                  type="text"
                  value={payNotes}
                  onChange={e => setPayNotes(e.target.value)}
                  placeholder="e.g. Paid via transfer"
                  className={inputCls}
                />
              </FieldRow>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleMarkPaid}
                className="flex-1 bg-gold hover:bg-gold-dark text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors cursor-pointer"
              >
                Confirm payment
              </button>
              <button
                onClick={() => setShowPayModal(null)}
                className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}