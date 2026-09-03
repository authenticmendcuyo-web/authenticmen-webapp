'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
    Users, UserCheck, CalendarPlus, Clock,
    TrendingUp, TrendingDown, Wallet, PartyPopper, Cake, Heart, Eye,
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie,
} from 'recharts';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { Cell } = require('recharts') as typeof import('recharts');
import Link from 'next/link';
import { dataLayer, type Member } from '@/lib/data';
import { fmt, fmtDate, fmtMonth, getCelebrations, initials, type Celebration, THIS_MONTH, TODAY } from '../_lib';
import { MessageButton } from '../_components/shared';
import { CelebrationMessageModal } from '../_components/CelebrationMessageModal';

// Matches --color-gold-dark in globals.css
const BRAND = '#c48f2a';
const STATUS_COLORS: Record<string, string> = {
    Active: '#10b981',
    New: '#0ea5e9',
    Visitor: '#f59e0b',
    Inactive: '#a8a29e',
};

const RECENT_COUNT = 5;

type DuesSummary = { collected: number; expected: number; paidCount: number; memberCount: number };

function statusBadge(status: Member['status']) {
    return status === 'Active' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
        : status === 'New' ? 'bg-sky-50 text-sky-700 ring-sky-200'
        : status === 'Visitor' ? 'bg-amber-50 text-amber-700 ring-amber-200'
        : 'bg-stone-100 text-stone-500 ring-stone-200';
}

function KpiCard({
    icon: Icon, label, value, sub, trend,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    sub?: string;
    trend?: number;
}) {
    return (
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 hover:shadow-md hover:shadow-stone-200/50 transition-shadow p-5">
            <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5 text-gold-dark" />
                </div>
                {trend != null && trend !== 0 && (
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                        trend > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    }`}>
                        {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {trend > 0 ? `+${trend}` : trend}
                    </span>
                )}
            </div>
            <p className="text-[1.65rem] font-bold text-stone-900 tracking-tight">{value}</p>
            <p className="text-sm text-stone-500 mt-1">{label}</p>
            {sub && <p className="text-xs text-stone-400 mt-0.5">{sub}</p>}
        </div>
    );
}

export default function AdminDashboardPage() {
    const router = useRouter();
    const [members, setMembers] = useState<Member[]>([]);
    const [monthlyAmount, setMonthlyAmount] = useState(0);
    const [dues, setDues] = useState<DuesSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeCelebration, setActiveCelebration] = useState<Celebration | null>(null);


    useEffect(() => {
        let alive = true;
        (async () => {
            // getDuesSummary is optional — the dues card degrades gracefully if it's not wired yet.
            const duesPromise: Promise<DuesSummary | null> =
                typeof (dataLayer as any).getDuesSummary === 'function'
                    ? (dataLayer as any).getDuesSummary(THIS_MONTH).catch(() => null)
                    : Promise.resolve(null);

            const [mems, amt, d] = await Promise.all([
                dataLayer.listMembers(),
                dataLayer.getMonthlyAmount(),
                duesPromise,
            ]);
            if (!alive) return;
            setMembers(mems);
            setMonthlyAmount(amt);
            setDues(d);
            setLoading(false);
        })();
        return () => { alive = false; };
    }, []);

    // ── Stats ─────────────────────────────────────────────────
    const total = members.length;
    const active = members.filter(m => m.status === 'Active').length;
    const newThisMonth = members.filter(m => m.date_joined.startsWith(THIS_MONTH)).length;
    const today = members.filter(m => m.date_joined === TODAY).length;
    const activePct = total ? Math.round((active / total) * 100) : 0;

    // ── 6-month registration trend ────────────────────────────
    const months = useMemo(() => {
        const [y, m] = THIS_MONTH.split('-').map(Number);
        return Array.from({ length: 6 }, (_, i) => {
            const d = new Date(y, m - 1 - (5 - i), 1);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        });
    }, []);

    const trendData = months.map(mo => ({
        label: new Date(`${mo}-01`).toLocaleString('en-US', { month: 'short' }),
        count: members.filter(m => m.date_joined.startsWith(mo)).length,
    }));

    const newLastMonth = members.filter(m => m.date_joined.startsWith(months[4])).length;
    const monthDelta = newThisMonth - newLastMonth;

    // ── Status breakdown ──────────────────────────────────────
    const statusData = (['Active', 'New', 'Visitor', 'Inactive'] as const)
        .map(s => ({ name: s, value: members.filter(m => m.status === s).length, color: STATUS_COLORS[s] }))
        .filter(s => s.value > 0);

    // ── Celebrations (birthdays & anniversaries) ────────────────
    const celebrations = useMemo(() => getCelebrations(members).slice(0, RECENT_COUNT), [members]);

    // ── Recent members ────────────────────────────────────────
    const recentMembers = useMemo(() =>
        [...members].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, RECENT_COUNT),
        [members]
    );

    const duesPct = dues && dues.memberCount ? Math.round((dues.paidCount / dues.memberCount) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* Welcome */}
            <div className="flex items-center justify-between">
                <p className="text-stone-500 text-sm">
                    Welcome back. Here&rsquo;s what&rsquo;s happening in Authentic Men.
                </p>
                <span className="hidden sm:block text-xs text-stone-400">{fmtDate(TODAY)}</span>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <KpiCard icon={Users} label="Total members" value={loading ? '—' : String(total)}
                    sub={loading ? undefined : `+${newThisMonth} this month`} />
                <KpiCard icon={UserCheck} label="Active" value={loading ? '—' : String(active)}
                    sub={loading ? undefined : `${activePct}% of register`} />
                <KpiCard icon={CalendarPlus} label="New this month" value={loading ? '—' : String(newThisMonth)}
                    sub={fmtMonth(THIS_MONTH)} trend={loading ? undefined : monthDelta} />
                <KpiCard icon={Clock} label="Registered today" value={loading ? '—' : String(today)}
                    sub="Today" />
            </div>

            {/* Celebrations */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-gold/10 flex items-center justify-center">
                            <PartyPopper className="w-3.5 h-3.5 text-gold-dark" />
                        </span>
                        <h2 className="text-sm font-semibold text-stone-900">Celebrations</h2>
                    </div>
                    <a
                        href="/admin/celebrations"
                        className="text-xs font-medium text-gold-dark hover:text-gold transition-colors"
                    >
                        See all →
                    </a>
                </div>

                {loading ? (
                    <p className="text-sm text-stone-400 py-2">Loading…</p>
                ) : celebrations.length === 0 ? (
                    <p className="text-sm text-stone-400 py-2">No birthdays or anniversaries coming up.</p>
                ) : (
                    <ul className="divide-y divide-stone-100">
                        {celebrations.map(c => (
                            <li
                                key={`${c.type}-${c.member.id}`}
                                role="button"
                                tabIndex={0}
                                onClick={() => router.push(`/admin/directory/${c.member.id}`)}
                                onKeyDown={e => { if (e.key === 'Enter') router.push(`/admin/directory/${c.member.id}`); }}
                                className="flex items-center justify-between gap-3 py-2.5 -mx-2 px-2 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors outline-none focus-visible:bg-stone-50"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                        c.type === 'birthday' ? 'bg-amber-50' : 'bg-rose-50'
                                    }`}>
                                        {c.type === 'birthday'
                                            ? <Cake className="w-4 h-4 text-amber-600" />
                                            : <Heart className="w-4 h-4 text-rose-600" />}
                                    </div>
                                    <div className="min-w-0">
                                        <Link
                                            href={`/admin/directory/${c.member.id}`}
                                            onClick={e => e.stopPropagation()}
                                            className="text-sm font-medium text-stone-900 truncate hover:text-gold-dark hover:underline transition-colors"
                                        >
                                            {c.member.full_name}
                                        </Link>
                                        <p className="text-xs text-stone-400 truncate">
                                            {c.type === 'birthday' ? 'Birthday' : 'Anniversary'} · {c.label}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${
                                        c.daysAway === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-gold/10 text-gold-dark'
                                    }`}>
                                        {c.daysAway === 0 ? 'Today' : c.daysAway === 1 ? 'Tomorrow' : `In ${c.daysAway} days`}
                                    </span>
                                    <Link
                                        href={`/admin/directory/${c.member.id}`}
                                        className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors bg-stone-100 text-stone-600 hover:bg-stone-200"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                        View details
                                    </Link>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-3">
                {/* Registration trend */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-stone-900">Registrations</h2>
                        <span className="text-xs text-stone-400">Last 6 months</span>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <AreaChart data={trendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="brandFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={BRAND} stopOpacity={0.22} />
                                    <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#a8a29e' }} axisLine={false} tickLine={false} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#a8a29e' }} axisLine={false} tickLine={false} width={32} />
                            <Tooltip
                                contentStyle={{ borderRadius: 12, border: '1px solid #e7e5e4', fontSize: 12 }}
                                labelStyle={{ color: '#1c1917', fontWeight: 600 }}
                            />
                            <Area type="monotone" dataKey="count" name="New members" stroke={BRAND} strokeWidth={2} fill="url(#brandFill)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Status breakdown */}
                <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                    <h2 className="text-sm font-semibold text-stone-900 mb-4">By status</h2>
                    {loading || statusData.length === 0 ? (
                        <div className="h-[200px] grid place-items-center text-sm text-stone-400">
                            {loading ? 'Loading…' : 'No data'}
                        </div>
                    ) : (
                        <>
                            <ResponsiveContainer width="100%" height={160}>
                                <PieChart>
                                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
                                        {statusData.map(s => <Cell key={s.name} fill={s.color} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e7e5e4', fontSize: 12 }} />
                                </PieChart>
                            </ResponsiveContainer>
                            <ul className="mt-3 space-y-1.5">
                                {statusData.map(s => (
                                    <li key={s.name} className="flex items-center justify-between text-xs">
                                        <span className="flex items-center gap-2 text-stone-600">
                                            <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                                            {s.name}
                                        </span>
                                        <span className="font-medium text-stone-900">{s.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </div>

            {/* Dues this month */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-gold/10 flex items-center justify-center">
                            <Wallet className="w-3.5 h-3.5 text-gold-dark" />
                        </span>
                        <h2 className="text-sm font-semibold text-stone-900">Monthly dues — {fmtMonth(THIS_MONTH)}</h2>
                    </div>
                    <span className="text-xs text-stone-400">{fmt(monthlyAmount)} / member</span>
                </div>

                {dues ? (
                    <div className="grid sm:grid-cols-3 gap-4 items-center">
                        <div>
                            <p className="text-2xl font-bold text-stone-900">{fmt(dues.collected)}</p>
                            <p className="text-xs text-stone-400 mt-0.5">Collected of {fmt(dues.expected)} expected</p>
                        </div>
                        <div className="sm:col-span-2">
                            <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
                                <span>{dues.paidCount} of {dues.memberCount} men paid</span>
                                <span className="font-medium text-stone-700">{duesPct}%</span>
                            </div>
                            <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                                <div className="h-full rounded-full bg-gold" style={{ width: `${duesPct}%` }} />
                            </div>
                            <p className="text-xs text-stone-400 mt-2">{dues.memberCount - dues.paidCount} outstanding</p>
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-stone-400 py-2">
                        {loading ? 'Loading…' : 'Dues tracking will appear here once contributions are recorded.'}
                    </p>
                )}
            </div>

            {/* Recent members */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
                <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-stone-900">Recent members</h2>
                    <a
                        href="/admin/directory"
                        className="text-xs font-medium text-gold-dark hover:text-gold transition-colors"
                    >
                        See all →
                    </a>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs uppercase tracking-wide text-stone-400 border-b border-stone-100 bg-stone-50/60">
                                <th className="font-medium px-5 py-3">Name</th>
                                <th className="font-medium px-5 py-3 hidden sm:table-cell">Phone</th>
                                <th className="font-medium px-5 py-3 hidden md:table-cell">Area</th>
                                <th className="font-medium px-5 py-3">Status</th>
                                <th className="font-medium px-5 py-3 hidden lg:table-cell">Joined</th>
                                <th className="px-5 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr><td colSpan={6} className="px-5 py-10 text-center text-stone-400">Loading…</td></tr>
                            ) : recentMembers.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-10 text-center text-stone-400">No members yet.</td></tr>
                            ) : (
                                recentMembers.map(m => (
                                    <tr
                                        key={m.id}
                                        className="hover:bg-stone-50 transition-colors cursor-pointer"
                                        onClick={() => router.push(`/admin/directory/${m.id}`)}
                                    >
                                        <td className="px-5 py-3">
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
                                                    <Link
                                                        href={`/admin/directory/${m.id}`}
                                                        onClick={e => e.stopPropagation()}
                                                        className="font-medium text-stone-900 hover:text-gold-dark hover:underline transition-colors"
                                                    >
                                                        {m.full_name}
                                                    </Link>
                                                    <p className="text-xs text-stone-400 sm:hidden">{m.phone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-stone-500 hidden sm:table-cell">{m.phone}</td>
                                        <td className="px-5 py-3 text-stone-500 hidden md:table-cell">{m.area ?? '—'}</td>
                                        <td className="px-5 py-3">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ${statusBadge(m.status)}`}>
                                                {m.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-stone-500 hidden lg:table-cell">{fmtDate(m.date_joined)}</td>
                                        <td className="px-5 py-3 text-right" onClick={e => e.stopPropagation()}>
                                            <Link
                                                href={`/admin/directory/${m.id}`}
                                                aria-label={`View ${m.full_name}`}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {activeCelebration && (
                <CelebrationMessageModal
                    celebration={activeCelebration}
                    onClose={() => setActiveCelebration(null)}
                />
            )}
        </div>
    );
}