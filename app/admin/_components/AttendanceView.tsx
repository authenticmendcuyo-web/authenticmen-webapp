'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, UserPlus, Search, ChevronRight, FileDown } from 'lucide-react';
import {
  dataLayer,
  type Role, type SessionWithStats, type MemberAttendanceStatus, type AttendanceStatus,
} from '@/lib/data';
import { Pill, StatCard, StatusPill, FieldRow, inputCls, Pagination } from './shared';
import { MemberModal } from './MemberModal';
import { fmtDate, initials, ATTENDANCE_STATUS_CFG, exportAttendancePDF } from '../_lib';

const PAGE_SIZE = 10;
const STATUS_OPTIONS: AttendanceStatus[] = ['present', 'excused', 'absent'];

function AttendanceToggle({
  value, onChange, disabled,
}: {
  value: AttendanceStatus;
  onChange: (status: AttendanceStatus) => void;
  disabled?: boolean;
}) {
  return (
    <div className="inline-flex rounded-lg border border-stone-100 overflow-hidden">
      {STATUS_OPTIONS.map(opt => {
        const active = value === opt;
        const cfg = ATTENDANCE_STATUS_CFG[opt];
        return (
          <button
            key={opt}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt)}
            className={`px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:cursor-default disabled:opacity-50 ${
              active ? cfg.pill : 'bg-white text-stone-400 hover:bg-stone-50'
            }`}
          >
            {cfg.label}
          </button>
        );
      })}
    </div>
  );
}

export function AttendanceView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [sessions,          setSessions]          = useState<SessionWithStats[]>([]);
  const [loading,           setLoading]           = useState(true);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [statusList,        setStatusList]        = useState<MemberAttendanceStatus[]>([]);
  const [detailLoading,     setDetailLoading]     = useState(false);
  const [showNewSession,    setShowNewSession]    = useState(false);
  const [showWalkIn,        setShowWalkIn]        = useState(false);
  const [search,            setSearch]            = useState('');
  const [page,              setPage]              = useState(1);

  const [sessName,   setSessName]   = useState('');
  const [sessDate,   setSessDate]   = useState('');
  const [sessSaving, setSessSaving] = useState(false);

  async function loadSessions() {
    setLoading(true);
    setSessions(await dataLayer.listAttendanceSessions());
    setLoading(false);
  }

  async function loadDetail(id: string) {
    setDetailLoading(true);
    setStatusList(await dataLayer.getAttendanceStatus(id));
    setDetailLoading(false);
  }

  useEffect(() => { loadSessions(); }, []);
  useEffect(() => {
    if (selectedSessionId) loadDetail(selectedSessionId);
    else setStatusList([]);
    setPage(1);
    setSearch('');
  }, [selectedSessionId]);

  async function handleCreateSession(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sessName.trim() || !sessDate) return;
    setSessSaving(true);
    const session = await dataLayer.createAttendanceSession({ name: sessName.trim(), date: sessDate });
    setSessName(''); setSessDate('');
    setSessSaving(false);
    setShowNewSession(false);
    await loadSessions();
    setSelectedSessionId(session.id);
  }

  async function handleMark(memberId: string, status: AttendanceStatus) {
    if (!selectedSessionId) return;
    await dataLayer.markAttendance(selectedSessionId, memberId, status);
    await loadDetail(selectedSessionId);
    await loadSessions();
  }

  // ── Detail view ─────────────────────────────────────────────────────────────

  if (selectedSessionId) {
    const session = sessions.find(s => s.id === selectedSessionId);

    const filtered = statusList.filter(s => {
      if (!search) return true;
      const q = search.toLowerCase();
      return s.member.full_name.toLowerCase().includes(q) || s.member.phone.includes(q);
    });

    const presentCount = statusList.filter(s => s.status === 'present').length;
    const excusedCount = statusList.filter(s => s.status === 'excused').length;
    const absentCount  = statusList.filter(s => s.status === 'absent').length;
    const attendancePct = statusList.length ? Math.round((presentCount / statusList.length) * 100) : 0;

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage  = Math.min(page, pageCount);
    const pageRows  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
    const firstRow  = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const lastRow   = Math.min(safePage * PAGE_SIZE, filtered.length);

    return (
      <div>
        <button
          onClick={() => setSelectedSessionId(null)}
          className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          All sessions
        </button>

        {session && (
          <div className="mb-6">
            <h2 className="text-xl font-serif font-bold text-stone-900">{session.name}</h2>
            <p className="text-sm text-stone-400">{fmtDate(session.date)}</p>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <StatCard label="Present"  value={String(presentCount)} />
          <StatCard label="Excused"  value={String(excusedCount)} />
          <StatCard label="Absent"   value={String(absentCount)} />
          <StatCard label="Attendance rate" value={`${attendancePct}%`} />
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 px-5 py-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-stone-500">{presentCount} of {statusList.length} men present</span>
            <span className="text-xs font-semibold text-stone-700">{attendancePct}%</span>
          </div>
          <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-600 transition-all duration-500" style={{ width: `${attendancePct}%` }} />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <div className="relative flex-1 min-w-52">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name or phone…"
              className="w-full rounded-lg border border-stone-100 bg-white pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
          </div>
          <button
            onClick={() => session && exportAttendancePDF(session, statusList)}
            disabled={statusList.length === 0}
            className="ml-auto inline-flex items-center gap-1.5 text-sm border border-stone-200 hover:bg-stone-50 text-stone-600 px-3 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileDown className="w-4 h-4 text-stone-400" />
            Export PDF
          </button>
          {canWrite && (
            <button
              onClick={() => setShowWalkIn(true)}
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-gold hover:bg-gold-dark text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Add walk-in
            </button>
          )}
        </div>

        {detailLoading ? (
          <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <p className="text-sm">{search ? 'No members match your search.' : 'No members on the register yet.'}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100 bg-stone-50 text-left">
                    <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Member</th>
                    <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden md:table-cell">Email</th>
                    <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden sm:table-cell">Area</th>
                    <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden lg:table-cell">Joined</th>
                    <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide text-right">Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {pageRows.map(({ member, status }) => (
                    <tr key={member.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">

                          <div>
                            <p className="font-medium text-stone-900">{member.full_name}</p>
                            <p className="text-xs text-stone-400">{member.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-500 text-sm hidden md:table-cell">{member.email ?? '—'}</td>
                      <td className="px-4 py-3 text-stone-500 text-sm hidden sm:table-cell">{member.area ?? '—'}</td>
                      <td className="px-4 py-3"><StatusPill status={member.status} /></td>
                      <td className="px-4 py-3 text-stone-500 text-xs hidden lg:table-cell">{fmtDate(member.date_joined)}</td>
                      <td className="px-4 py-3 text-right">
                        {canWrite ? (
                          <AttendanceToggle value={status} onChange={s => handleMark(member.id, s)} />
                        ) : (
                          <Pill className={ATTENDANCE_STATUS_CFG[status].pill}>{ATTENDANCE_STATUS_CFG[status].label}</Pill>
                        )}
                      </td>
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
              totalCount={filtered.length}
              totalUnfiltered={statusList.length}
            />
          </div>
        )}

        {/* Walk-in modal — registers a new member and marks them present in this session */}
        {showWalkIn && (
          <MemberModal
            mode="add"
            onClose={() => setShowWalkIn(false)}
            onSave={async (member) => {
              await dataLayer.markAttendance(selectedSessionId, member.id, 'present');
              await loadDetail(selectedSessionId);
              await loadSessions();
            }}
          />
        )}
      </div>
    );
  }

  // ── List view ───────────────────────────────────────────────────────────────

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-500">
          {sessions.length} session{sessions.length !== 1 ? 's' : ''}
        </p>
        {canWrite && (
          <button
            onClick={() => setShowNewSession(true)}
            className="flex items-center gap-2 text-sm font-medium bg-gold hover:bg-gold-dark text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New session
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No sessions yet.</p>
          {canWrite && <p className="text-xs mt-1">Create one to start taking attendance.</p>}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map(s => {
            const pct = s.totalMembers ? Math.round((s.presentCount / s.totalMembers) * 100) : 0;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedSessionId(s.id)}
                className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 text-left hover:border-gold/30 hover:shadow-sm transition-all group cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <Pill className="bg-sky-50 text-sky-700">{fmtDate(s.date)}</Pill>
                  <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-gold-dark transition-colors shrink-0 mt-0.5" />
                </div>
                <p className="font-semibold text-stone-900 text-sm leading-snug mb-4">{s.name}</p>
                <div className="flex items-baseline gap-3">
                  <p className="text-xl font-serif font-bold text-stone-900">{s.presentCount}/{s.totalMembers}</p>
                  <p className="text-xs text-stone-400">{pct}% attendance</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* New session modal */}
      {showNewSession && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowNewSession(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-stone-900 text-lg mb-5">New session</h3>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <FieldRow label="Session name">
                <input
                  type="text"
                  value={sessName}
                  onChange={e => setSessName(e.target.value)}
                  required
                  placeholder="e.g. Sunday Service, Men's Sunday"
                  className={inputCls}
                  autoFocus
                />
              </FieldRow>
              <FieldRow label="Date">
                <input type="date" value={sessDate} onChange={e => setSessDate(e.target.value)} required className={inputCls} />
              </FieldRow>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={sessSaving} className="flex-1 bg-gold hover:bg-gold-dark text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                  {sessSaving ? 'Creating…' : 'Create session'}
                </button>
                <button type="button" onClick={() => setShowNewSession(false)} className="px-4 py-3 rounded-lg border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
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
