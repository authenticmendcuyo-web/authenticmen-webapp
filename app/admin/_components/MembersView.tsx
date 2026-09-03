'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react';
import { dataLayer, type Role, type Member } from '@/lib/data';
import { StatCard, StatusPill, Pagination } from './shared';
import { MemberModal } from './MemberModal';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from './Dropdown';
import { TODAY, THIS_MONTH, fmtDate, fmtMonth, exportMembersCSV, STATUSES, initials } from '../_lib';

type ModalState =
  | { mode: 'add' }
  | { mode: 'edit'; member: Member };

const PAGE_SIZE = 10;

export function MembersView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';
  const canDelete = role === 'super_admin';
  const router = useRouter();

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<Member['status'] | 'All'>('All');
  const [modal, setModal] = useState<ModalState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [live, setLive] = useState(false);
  const [page, setPage] = useState(1);

  async function loadMembers() {
    const data = await dataLayer.listMembers();
    setMembers(data);
    setLoading(false);
  }

  useEffect(() => {
    loadMembers();
    const unsub = dataLayer.subscribeToMembers(() => {
      setLive(true);
      setTimeout(() => setLive(false), 2500);
      loadMembers();
    });
    return unsub;
  }, []);

  // Reset to the first page whenever the result set changes.
  useEffect(() => { setPage(1); }, [search, statusFilter]);

  const filtered = useMemo(() => {
    const sorted = [...members].sort((a, b) => b.created_at.localeCompare(a.created_at));
    return sorted.filter(m => {
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return [m.full_name, m.phone, m.email, m.area, m.occupation, m.business_name, m.business_services]
        .some(v => v?.toLowerCase().includes(q));
    });
  }, [members, search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const firstRow = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const lastRow = Math.min(safePage * PAGE_SIZE, filtered.length);

  const stats = {
    total: members.length,
    active: members.filter(m => m.status === 'Active').length,
    newThisMonth: members.filter(m => m.date_joined.startsWith(THIS_MONTH)).length,
    today: members.filter(m => m.date_joined === TODAY).length,
  };

  async function handleDelete() {
    if (!deleteTarget) return;
    await dataLayer.deleteMember(deleteTarget.id);
    setDeleteTarget(null);
    await loadMembers();
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="min-w-0">
          <p className="text-sm text-stone-400 mt-0.5">The official Authentic Men register.</p>
        </div>
        {canWrite && (
          <button
            onClick={() => setModal({ mode: 'add' })}
            className="flex items-center justify-center cursor-pointer gap-2 text-sm font-semibold bg-gold hover:bg-gold-dark text-stone-950 px-4 py-2.5 rounded-lg transition-colors shrink-0"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Add member
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total members" value={String(stats.total)} />
        <StatCard label="Active" value={String(stats.active)} />
        <StatCard label="New this month" value={String(stats.newThisMonth)} sub={fmtMonth(THIS_MONTH)} />
        <StatCard label="Registered today" value={String(stats.today)} />
      </div>

      {/* Filter / search bar */}
      <div className="flex flex-wrap gap-3 mb-4 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-52">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name, phone, area, business…"
            className="w-full rounded-lg border border-stone-100 bg-white pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as Member['status'] | 'All')}
          className="rounded-lg border border-stone-100 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
        >
          <option value="All">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* Realtime indicator */}
        <div className={`flex items-center gap-1.5 text-xs transition-colors ${live ? 'text-emerald-600' : 'text-stone-400'}`}>
          <span className={`w-1.5 h-1.5 rounded-full transition-colors ${live ? 'bg-emerald-500 animate-pulse' : 'bg-stone-300'}`} />
          Live
        </div>

        {/* Export CSV */}
        <button
          onClick={() => exportMembersCSV(filtered)}
          className="ml-auto cursor-pointer flex items-center gap-1.5 text-sm border border-stone-200 hover:bg-stone-50 text-stone-600 px-3 py-2 rounded-lg transition-colors"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-stone-400">
            <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
            <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-sm text-stone-400 py-12 text-center">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">
            {search || statusFilter !== 'All' ? 'No members match your search.' : 'No members yet.'}
          </p>
          {canWrite && !search && statusFilter === 'All' && (
            <button onClick={() => setModal({ mode: 'add' })} className="mt-3 text-xs text-stone-500 hover:text-stone-900 underline underline-offset-2">
              Add the first member
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-160">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Member</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden md:table-cell">Email</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden sm:table-cell">Area</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden lg:table-cell">Department</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden lg:table-cell">Joined</th>
                  <th className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden xl:table-cell">Occupation</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {pageRows.map(m => (
                  <tr key={m.id} className="hover:bg-stone-50 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {m.photo_url ? (
                          <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 ring-1 ring-stone-200">
                            <Image src={m.photo_url} alt={m.full_name} fill className="object-cover" unoptimized />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#0a0f2e] flex items-center justify-center shrink-0">
                            <span className="text-gold text-[10px] font-bold">{initials(m.full_name)}</span>
                          </div>
                        )}
                        <div>
                          <Link href={`/admin/directory/${m.id}`} className="font-medium text-stone-900 hover:text-gold-dark hover:underline transition-colors">
                            {m.full_name}
                          </Link>
                          <p className="text-xs text-stone-400">{m.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden md:table-cell">{m.email ?? '—'}</td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden sm:table-cell">{m.area ?? '—'}</td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden lg:table-cell">{m.department ?? '—'}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={m.status} />
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-xs hidden lg:table-cell">{fmtDate(m.date_joined)}</td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden xl:table-cell">{m.occupation ?? '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            aria-label="Member actions"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" portal>
                          <DropdownMenuItem onClick={() => router.push(`/admin/directory/${m.id}`)}>
                            <Eye className="w-4 h-4 mr-2 text-stone-400" />
                            View
                          </DropdownMenuItem>
                          {canWrite && (
                            <DropdownMenuItem onClick={() => setModal({ mode: 'edit', member: m })}>
                              <Pencil className="w-4 h-4 mr-2 text-stone-400" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          {canDelete && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setDeleteTarget(m)}
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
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
            totalUnfiltered={members.length}
          />
        </div>
      )}

      {/* Add / edit modal */}
      {modal && (
        <MemberModal
          mode={modal.mode}
          member={modal.mode === 'edit' ? modal.member : undefined}
          onClose={() => setModal(null)}
          onSave={loadMembers}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-stone-900 text-lg mb-2">Delete member?</h3>
            <p className="text-sm text-stone-500 mb-6">
              This will permanently remove <strong>{deleteTarget.full_name}</strong> from the register. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors">
                Yes, delete
              </button>
              <button onClick={() => setDeleteTarget(null)} className="px-5 py-2.5 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}