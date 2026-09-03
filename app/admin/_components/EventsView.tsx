'use client';

import { useState, useEffect } from 'react';
import {
  dataLayer,
  type Role, type Member, type EventWithTotal, type EventDetail, type ContributionEventType,
} from '@/lib/data';
import { Pill, StatCard, FieldRow, inputCls, Pagination } from './shared';
import { fmt, fmtDate, initials, EVENT_TYPE_LABELS, EVENT_TYPE_COLORS, exportEventContributionsPDF } from '../_lib';

const PAGE_SIZE = 10;

export function EventsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [events, setEvents] = useState<EventWithTotal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [eventDetail, setEventDetail] = useState<EventDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [showAddContrib, setShowAddContrib] = useState(false);
  const [allMembers, setAllMembers] = useState<Pick<Member, 'id' | 'full_name'>[]>([]);
  const [page, setPage] = useState(1);

  const [evName, setEvName] = useState('');
  const [evType, setEvType] = useState<ContributionEventType>('burial');
  const [evDate, setEvDate] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evSaving, setEvSaving] = useState(false);

  const [contribMemberId, setContribMemberId] = useState('');
  const [contribAmount, setContribAmount] = useState('');
  const [contribNotes, setContribNotes] = useState('');
  const [contribSaving, setContribSaving] = useState(false);

  async function loadEvents() {
    setLoading(true);
    const [evs, mems] = await Promise.all([
      dataLayer.listContributionEvents(),
      dataLayer.listMembers(),
    ]);
    setEvents(evs);
    setAllMembers(mems);
    setLoading(false);
  }

  async function loadDetail(id: string) {
    setDetailLoading(true);
    setEventDetail(await dataLayer.getEventDetail(id));
    setDetailLoading(false);
  }

  useEffect(() => { loadEvents(); }, []);
  useEffect(() => {
    if (selectedEventId) loadDetail(selectedEventId);
    else setEventDetail(null);
    setPage(1);
  }, [selectedEventId]);

  async function handleCreateEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!evName.trim() || !evDate) return;
    setEvSaving(true);
    await dataLayer.createContributionEvent({
      name: evName.trim(), type: evType, date: evDate,
      description: evDesc.trim() || null,
    });
    setEvName(''); setEvType('burial'); setEvDate(''); setEvDesc('');
    setEvSaving(false);
    setShowNewEvent(false);
    await loadEvents();
  }

  async function handleAddContrib(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!contribMemberId || !contribAmount || !selectedEventId) return;
    setContribSaving(true);
    await dataLayer.recordEventContribution(
      selectedEventId, contribMemberId, Number(contribAmount), contribNotes || undefined,
    );
    setContribMemberId(''); setContribAmount(''); setContribNotes('');
    setContribSaving(false);
    setShowAddContrib(false);
    await loadDetail(selectedEventId);
    await loadEvents();
  }

  async function handleRemoveContrib(id: string) {
    await dataLayer.deleteContribution(id);
    if (selectedEventId) await loadDetail(selectedEventId);
    await loadEvents();
  }

  // ── Detail view ───────────────────────────────────────────────

  if (selectedEventId) {
    const ev = events.find(e => e.id === selectedEventId);
    const contributions = eventDetail?.contributions ?? [];
    const pageCount = Math.max(1, Math.ceil(contributions.length / PAGE_SIZE));
    const safePage = Math.min(page, pageCount);
    const pageRows = contributions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
    const firstRow = contributions.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const lastRow = Math.min(safePage * PAGE_SIZE, contributions.length);

    return (
      <div>
        {/* Back */}
        <button
          onClick={() => setSelectedEventId(null)}
          className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 transition-colors mb-6 cursor-pointer"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
          </svg>
          All events
        </button>

        {/* Event header */}
        {ev && (
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h2 className="text-xl font-serif font-bold text-stone-900">{ev.name}</h2>
              <Pill className={EVENT_TYPE_COLORS[ev.type]}>{EVENT_TYPE_LABELS[ev.type]}</Pill>
            </div>
            <p className="text-sm text-stone-400">
              {fmtDate(ev.date)}{ev.description ? ` · ${ev.description}` : ''}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <StatCard label="Total raised" value={fmt(eventDetail?.total ?? 0)} />
          <StatCard label="Contributors" value={String(eventDetail?.contributions.length ?? 0)} />
        </div>

        {detailLoading ? (
          <div className="text-sm text-stone-400 py-8 text-center">Loading…</div>
        ) : (
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden mb-4">
            {contributions.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-sm">
                No contributions recorded yet.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-stone-100 bg-stone-50 text-left">
                        <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Member</th>
                        <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden md:table-cell">Occupation</th>
                        <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Amount</th>
                        <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden sm:table-cell">Date</th>
                        {canWrite && <th className="px-4 py-3" />}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {pageRows.map(c => (
                        <tr key={c.id} className="hover:bg-stone-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                            
                              <div>
                                <p className="font-medium text-stone-900">{c.member.full_name}</p>
                                <p className="text-xs text-stone-400">{c.member.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-stone-400 text-xs hidden md:table-cell">{c.member.occupation ?? <span className="text-stone-200">—</span>}</td>
                          <td className="px-4 py-3 font-semibold text-stone-900">{fmt(c.amount)}</td>
                          <td className="px-4 py-3 text-stone-400 text-xs hidden sm:table-cell">{fmtDate(c.created_at)}</td>
                          {canWrite && (
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleRemoveContrib(c.id)}
                                className="text-xs text-stone-300 hover:text-red-500 transition-colors cursor-pointer"
                              >
                                Remove
                              </button>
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
                  totalCount={contributions.length}
                />
              </>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {canWrite && (
            <button
              onClick={() => setShowAddContrib(true)}
              className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
              Add contribution
            </button>
          )}
          <button
            onClick={() => ev && exportEventContributionsPDF(
              { name: ev.name, type: ev.type, date: ev.date, total: eventDetail?.total ?? 0 },
              contributions,
            )}
            disabled={contributions.length === 0}
            className="inline-flex items-center gap-1.5 text-sm border border-stone-200 hover:bg-stone-50 text-stone-600 px-3 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-400">
              <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
              <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
            </svg>
            Export PDF
          </button>
        </div>

        {/* Add contribution modal */}
        {showAddContrib && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowAddContrib(false)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
              <div className="mb-5">
                <h3 className="font-serif font-bold text-stone-900 text-xl">Add contribution</h3>
              </div>
              <form onSubmit={handleAddContrib} className="space-y-4">
                <FieldRow label="Member">
                  <select value={contribMemberId} onChange={e => setContribMemberId(e.target.value)} required className={inputCls}>
                    <option value="">Select member…</option>
                    {allMembers.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
                  </select>
                </FieldRow>
                <FieldRow label="Amount (₦)">
                  <input type="number" value={contribAmount} onChange={e => setContribAmount(e.target.value)} required min={1} className={inputCls} />
                </FieldRow>
                <FieldRow label="Notes (optional)">
                  <input type="text" value={contribNotes} onChange={e => setContribNotes(e.target.value)} placeholder="e.g. On behalf of family" className={inputCls} />
                </FieldRow>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={contribSaving} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                    {contribSaving ? 'Saving…' : 'Save'}
                  </button>
                  <button type="button" onClick={() => setShowAddContrib(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── List view ─────────────────────────────────────────────────

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {events.length} event{events.length !== 1 ? 's' : ''}
        </p>
        {canWrite && (
          <button
            onClick={() => setShowNewEvent(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            New event
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No events yet.</p>
          {canWrite && <p className="text-xs mt-1">Create one to start recording contributions.</p>}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {events.map(ev => (
            <button
              key={ev.id}
              onClick={() => setSelectedEventId(ev.id)}
              className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 text-left hover:border-amber-200 hover:shadow-sm transition-all group cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <Pill className={EVENT_TYPE_COLORS[ev.type]}>{EVENT_TYPE_LABELS[ev.type]}</Pill>
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-200 group-hover:text-amber-400 transition-colors shrink-0 mt-0.5">
                  <path fillRule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="font-semibold text-stone-900 text-sm leading-snug mb-1">{ev.name}</p>
              <p className="text-xs text-stone-400 mb-4">{fmtDate(ev.date)}</p>
              <div className="flex items-baseline gap-2.5">
                <p className="text-2xl font-serif font-bold text-stone-900">{fmt(ev.total)}</p>
                <p className="text-xs text-stone-400">{ev.contributorCount} contributor{ev.contributorCount !== 1 ? 's' : ''}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* New event modal */}
      {showNewEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowNewEvent(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">New event</h3>
              <p className="text-sm text-stone-400 mt-0.5">Create a contribution drive</p>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <FieldRow label="Event name">
                <input
                  type="text"
                  value={evName}
                  onChange={e => setEvName(e.target.value)}
                  required
                  placeholder="e.g. Burial — Bro. John's father"
                  className={inputCls}
                  autoFocus
                />
              </FieldRow>
              <div className="grid grid-cols-2 gap-3">
                <FieldRow label="Type">
                  <select value={evType} onChange={e => setEvType(e.target.value as ContributionEventType)} className={inputCls}>
                    <option value="burial">Burial</option>
                    <option value="wedding">Wedding</option>
                    <option value="other">Other</option>
                  </select>
                </FieldRow>
                <FieldRow label="Date">
                  <input type="date" value={evDate} onChange={e => setEvDate(e.target.value)} required className={inputCls} />
                </FieldRow>
              </div>
              <FieldRow label="Description (optional)">
                <input type="text" value={evDesc} onChange={e => setEvDesc(e.target.value)} placeholder="Additional details" className={inputCls} />
              </FieldRow>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={evSaving} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                  {evSaving ? 'Creating…' : 'Create event'}
                </button>
                <button type="button" onClick={() => setShowNewEvent(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}