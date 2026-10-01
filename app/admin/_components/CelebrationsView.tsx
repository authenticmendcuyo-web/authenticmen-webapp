'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Cake, Heart, Search, Eye, ImageIcon } from 'lucide-react';
import { dataLayer, type Member } from '@/lib/data';
import { getCelebrations, type Celebration } from '../_lib';
import { StatCard, MessageButton, Pagination } from './shared';
import { CelebrationMessageModal } from './CelebrationMessageModal';
import { BirthdayFlyerModal } from './BirthdayFlyerModal';

const PAGE_SIZE = 10;

function CelebrationIcon({ type }: { type: Celebration['type'] }) {
    return (
        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
            type === 'birthday' ? 'bg-amber-50' : 'bg-rose-50'
        }`}>
            {type === 'birthday'
                ? <Cake className="w-4 h-4 text-amber-600" />
                : <Heart className="w-4 h-4 text-rose-600" />}
        </div>
    );
}

function CelebrationRow({ c, onMessage, onFlyer }: { c: Celebration; onMessage: (c: Celebration) => void; onFlyer: (c: Celebration) => void }) {
    const router = useRouter();
    return (
        <li
            role="button"
            tabIndex={0}
            onClick={() => router.push(`/admin/directory/${c.member.id}`)}
            onKeyDown={e => { if (e.key === 'Enter') router.push(`/admin/directory/${c.member.id}`); }}
            className="flex items-center justify-between gap-3 px-5 py-3.5 cursor-pointer hover:bg-stone-50 transition-colors outline-none focus-visible:bg-stone-50"
        >
            <div className="flex items-center gap-3 min-w-0">
                <CelebrationIcon type={c.type} />
                <div className="min-w-0">
                    <Link
                        href={`/admin/directory/${c.member.id}`}
                        onClick={e => e.stopPropagation()}
                        className="text-sm font-medium text-stone-900 truncate hover:text-gold-dark hover:underline transition-colors"
                    >
                        {c.member.full_name}
                    </Link>
                    <p className="text-xs text-stone-400 truncate">
                        {c.type === 'birthday' ? 'Birthday' : 'Anniversary'} · {c.label} · {c.member.phone}
                    </p>
                </div>
            </div>
            <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                {c.daysAway > 0 && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${
                        c.daysAway <= 7 ? 'bg-sky-50 text-sky-700' : 'bg-stone-100 text-stone-500'
                    }`}>
                        {c.daysAway === 1 ? 'Tomorrow' : `In ${c.daysAway} days`}
                    </span>
                )}
                <Link
                    href={`/admin/directory/${c.member.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors bg-stone-100 text-stone-600 hover:bg-stone-200"
                >
                    <Eye className="w-3.5 h-3.5" />
                    View details
                </Link>
                {c.type === 'birthday' && (
                    <button
                        type="button"
                        onClick={() => onFlyer(c)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer bg-amber-50 text-amber-700 hover:bg-amber-100"
                    >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Flyer
                    </button>
                )}
                {/* <MessageButton onClick={() => onMessage(c)} /> */}
            </div>
        </li>
    );
}

export function CelebrationsView() {
    const [members, setMembers] = useState<Member[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [activeCelebration, setActiveCelebration] = useState<Celebration | null>(null);
    const [flyerFor, setFlyerFor] = useState<Celebration | null>(null);

    useEffect(() => {
        let alive = true;
        const refresh = () => dataLayer.listMembers().then(m => { if (alive) { setMembers(m); setLoading(false); } });
        refresh();
        const unsubscribe = dataLayer.subscribeToMembers(refresh);
        return () => { alive = false; unsubscribe(); };
    }, []);

    // windowDays: 365 surfaces every member on record, not just the upcoming week.
    const celebrations = useMemo(() => getCelebrations(members, 365), [members]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return celebrations;
        return celebrations.filter(c => c.member.full_name.toLowerCase().includes(q));
    }, [celebrations, query]);

    const today = filtered.filter(c => c.daysAway === 0);
    const upcoming = filtered.filter(c => c.daysAway > 0);

    // Reset to the first page whenever the result set changes.
    useEffect(() => { setPage(1); }, [query]);

    const pageCount = Math.max(1, Math.ceil(upcoming.length / PAGE_SIZE));
    const safePage = Math.min(page, pageCount);
    const pageRows = upcoming.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
    const firstRow = upcoming.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const lastRow = Math.min(safePage * PAGE_SIZE, upcoming.length);

    const todayCount = celebrations.filter(c => c.daysAway === 0).length;
    const weekCount = celebrations.filter(c => c.daysAway <= 7).length;
    const monthCount = celebrations.filter(c => c.daysAway <= 30).length;

    return (
        <div className="space-y-6">
            <div>
                <p className="text-sm text-stone-500 mt-1">
                    Birthdays and wedding anniversaries across the register — copy a message to share in the WhatsApp group.
                </p>
            </div>

            <div className="grid grid-cols-3 gap-6">
                <StatCard label="Today" value={loading ? '—' : String(todayCount)} />
                <StatCard label="This week" value={loading ? '—' : String(weekCount)} />
                <StatCard label="This month" value={loading ? '—' : String(monthCount)} />
            </div>

            <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search by name…"
                    className="w-full sm:w-80 rounded-lg border border-stone-200 pl-9 pr-4 py-2.5 text-sm transition-colors focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 bg-white"
                />
            </div>

            {/* Today */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
                <div className="px-5 py-4 border-b border-stone-100">
                    <h2 className="text-sm font-semibold text-stone-900">Today</h2>
                </div>
                {loading ? (
                    <p className="px-5 py-8 text-center text-stone-400 text-sm">Loading…</p>
                ) : today.length === 0 ? (
                    <p className="px-5 py-8 text-center text-stone-400 text-sm">
                        {query ? 'No matches for today.' : 'No one is celebrating today.'}
                    </p>
                ) : (
                    <ul className="divide-y divide-stone-100">
                        {today.map(c => (
                            <CelebrationRow key={`${c.type}-${c.member.id}`} c={c} onMessage={setActiveCelebration} onFlyer={setFlyerFor} />
                        ))}
                    </ul>
                )}
            </div>

            {/* Upcoming */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
                <div className="px-5 py-4 border-b border-stone-100">
                    <h2 className="text-sm font-semibold text-stone-900">Upcoming</h2>
                </div>
                {loading ? (
                    <p className="px-5 py-10 text-center text-stone-400 text-sm">Loading…</p>
                ) : upcoming.length === 0 ? (
                    <p className="px-5 py-10 text-center text-stone-400 text-sm">
                        {query ? 'No matches.' : 'No upcoming birthdays or anniversaries on record.'}
                    </p>
                ) : (
                    <>
                        <ul className="divide-y divide-stone-100">
                            {pageRows.map(c => (
                                <CelebrationRow key={`${c.type}-${c.member.id}`} c={c} onMessage={setActiveCelebration} onFlyer={setFlyerFor} />
                            ))}
                        </ul>
                        <Pagination
                            page={safePage}
                            pageCount={pageCount}
                            onPageChange={setPage}
                            firstRow={firstRow}
                            lastRow={lastRow}
                            totalCount={upcoming.length}
                        />
                    </>
                )}
            </div>

            {flyerFor && <BirthdayFlyerModal celebration={flyerFor} onClose={() => setFlyerFor(null)} />}

            {activeCelebration && (
                <CelebrationMessageModal
                    celebration={activeCelebration}
                    onClose={() => setActiveCelebration(null)}
                />
            )}
        </div>
    );
}
