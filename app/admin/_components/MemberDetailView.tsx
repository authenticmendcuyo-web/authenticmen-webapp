'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft, Phone, Mail, MapPin, Cake, Heart, Briefcase, Building2, Package,
    Users as UsersIcon, FileText, Wallet, CalendarCheck, GraduationCap, Dna, Droplets, ExternalLink,
} from 'lucide-react';
import { dataLayer, type Role, type Member, type MemberContributions } from '@/lib/data';
import { MemberModal } from './MemberModal';
import { StatusPill, StatCard, Pill } from './shared';
import { fmt, fmtDate, fmtMonth, initials } from '../_lib';
import { fmtDobMonthDay } from '@/lib/dob';

export function MemberDetailView({ memberId, role }: { memberId: string; role: Role }) {
    const canWrite = role === 'coordinator' || role === 'super_admin';
    const canDelete = role === 'super_admin';
    const router = useRouter();

    const [member, setMember] = useState<Member | null | undefined>(undefined); // undefined = loading
    const [contrib, setContrib] = useState<MemberContributions | null>(null);
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);

    async function load() {
        const [m, c] = await Promise.all([
            dataLayer.getMember(memberId),
            dataLayer.getMemberContributions(memberId),
        ]);
        setMember(m);
        setContrib(c);
    }

    useEffect(() => { load(); }, [memberId]);

    async function handleDelete() {
        await dataLayer.deleteMember(memberId);
        router.replace('/admin/directory');
    }

    if (member === undefined) {
        return <div className="text-sm text-stone-400 py-12 text-center">Loading…</div>;
    }

    if (member === null) {
        return (
            <div className="text-center py-16">
                <p className="text-stone-500 text-sm mb-3">Member not found.</p>
                <Link href="/admin/directory" className="text-sm text-gold-dark hover:underline">← Back to directory</Link>
            </div>
        );
    }

    const totalContributed =
        (contrib?.monthly.reduce((s, c) => s + c.amount, 0) ?? 0) +
        (contrib?.events.reduce((s, c) => s + c.amount, 0) ?? 0);

    return (
        <div className="space-y-6">
            <Link href="/admin/directory" className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900 transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Member directory
            </Link>

            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                    {member.photo_url ? (
                        <div className="relative w-16 h-16 rounded-full overflow-hidden ring-2 ring-amber-300/60 ring-offset-2 shrink-0">
                            <Image src={member.photo_url} alt={member.full_name} fill className="object-cover" unoptimized />
                        </div>
                    ) : (
                        <div className="w-16 h-16 rounded-full bg-[#0a0f2e] flex items-center justify-center shrink-0">
                            <span className="text-gold text-lg font-bold">{initials(member.full_name)}</span>
                        </div>
                    )}
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl font-serif font-bold text-stone-900">{member.full_name}</h1>
                            <StatusPill status={member.status} />
                        </div>
                        <p className="text-sm text-stone-400 mt-0.5">
                            Joined {fmtDate(member.date_joined)} · {member.source === 'self' ? 'Self-registered' : 'Added by admin'}
                        </p>
                    </div>
                </div>

                {(canWrite || canDelete) && (
                    <div className="flex items-center gap-2">
                        {canWrite && (
                            <button
                                onClick={() => setEditing(true)}
                                className="text-sm font-medium border border-stone-200 hover:bg-stone-50 text-stone-700 px-4 py-2 rounded-lg transition-colors"
                            >
                                Edit
                            </button>
                        )}
                        {canDelete && (
                            <button
                                onClick={() => setDeleting(true)}
                                className="text-sm font-medium border border-red-200 hover:bg-red-50 text-red-600 px-4 py-2 rounded-lg transition-colors"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left column — profile */}
                <div className="space-y-4 lg:col-span-1">
                    {/* Full photo — for birthday wishes etc. */}
                    {member.photo_url && (
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
                            <div className="relative w-full aspect-square">
                                <Image
                                    src={member.photo_url}
                                    alt={member.full_name}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                />
                            </div>
                            <div className="px-4 py-3 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-semibold text-stone-900">{member.full_name}</p>
                                    {member.dob && (
                                        <p className="text-[11px] text-stone-400 mt-0.5 flex items-center gap-1">
                                            <Cake className="w-3 h-3" />
                                            {fmtDobMonthDay(member.dob)}
                                        </p>
                                    )}
                                </div>
                                <a
                                    href={member.photo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-[11px] text-gold-dark hover:text-gold font-medium transition-colors"
                                >
                                    Open full photo
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                        <h2 className="text-sm font-semibold text-stone-900 mb-4">Contact</h2>
                        <dl className="space-y-3 text-sm">
                            <div className="flex items-center gap-2.5">
                                <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.phone}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.email ?? '—'}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.area ?? '—'}</span>
                            </div>
                        </dl>
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                        <h2 className="text-sm font-semibold text-stone-900 mb-4">Personal details</h2>
                        <dl className="space-y-3 text-sm">
                            <div className="flex items-center gap-2.5">
                                <Cake className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{fmtDobMonthDay(member.dob)}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Heart className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">
                                    {member.marital_status}
                                    {member.marital_status === 'Married' && member.anniversary && ` · Anniversary ${fmtDate(member.anniversary)}`}
                                </span>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <Dna className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                                <div className="flex gap-5">
                                    <div>
                                        <p className="text-[10px] text-stone-400 uppercase tracking-wide mb-0.5">Genotype</p>
                                        <p className="text-sm text-stone-700 font-medium">{member.genotype ?? '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-stone-400 uppercase tracking-wide mb-0.5">Blood group</p>
                                        <p className="text-sm text-stone-700 font-medium flex items-center gap-1">
                                            <Droplets className="w-3 h-3 text-red-400 inline" />
                                            {member.blood_group ?? '—'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Briefcase className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.occupation ?? '—'}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Building2 className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.business_name ?? '—'}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Package className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.business_services ?? '—'}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <UsersIcon className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="text-stone-700">{member.department ?? '—'}</span>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <GraduationCap className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                                {member.trainings.length > 0 ? (
                                    <div className="flex flex-wrap gap-1.5">
                                        {member.trainings.map(t => (
                                            <Pill key={t} className="bg-gold/10 text-gold-dark">{t}</Pill>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-stone-700">—</span>
                                )}
                            </div>
                        </dl>
                    </div>

                    {member.notes && (
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
                            <h2 className="text-sm font-semibold text-stone-900 mb-3 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-stone-400" />
                                Notes
                            </h2>
                            <p className="text-sm text-stone-600 whitespace-pre-wrap">{member.notes}</p>
                        </div>
                    )}
                </div>

                {/* Right column — contributions */}
                <div className="space-y-4 lg:col-span-2">
                    <div className="grid grid-cols-3 gap-3">
                        <StatCard label="Total contributed" value={fmt(totalContributed)} />
                        <StatCard label="Months paid" value={String(contrib?.monthly.length ?? 0)} />
                        <StatCard label="Events supported" value={String(contrib?.events.length ?? 0)} />
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
                        <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-stone-400" />
                            <h2 className="text-sm font-semibold text-stone-900">Monthly levy history</h2>
                        </div>
                        {!contrib || contrib.monthly.length === 0 ? (
                            <p className="px-5 py-8 text-center text-stone-400 text-sm">No monthly payments recorded yet.</p>
                        ) : (
                            <ul className="divide-y divide-stone-100">
                                {contrib.monthly.map(c => (
                                    <li key={c.id} className="flex items-center justify-between px-5 py-3 text-sm gap-3">
                                        <span className="text-stone-700">{c.month ? fmtMonth(c.month) : '—'}</span>
                                        <span className="text-stone-400 text-xs">{fmtDate(c.created_at)}</span>
                                        <span className="font-medium text-stone-900 shrink-0">{fmt(c.amount)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
                        <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
                            <CalendarCheck className="w-4 h-4 text-stone-400" />
                            <h2 className="text-sm font-semibold text-stone-900">Event contributions</h2>
                        </div>
                        {!contrib || contrib.events.length === 0 ? (
                            <p className="px-5 py-8 text-center text-stone-400 text-sm">No event contributions recorded yet.</p>
                        ) : (
                            <ul className="divide-y divide-stone-100">
                                {contrib.events.map(c => (
                                    <li key={c.id} className="flex items-center justify-between px-5 py-3 text-sm gap-3">
                                        <div className="min-w-0">
                                            <p className="text-stone-700 truncate">{c.event.name}</p>
                                            <p className="text-xs text-stone-400">{fmtDate(c.created_at)}{c.notes ? ` · ${c.notes}` : ''}</p>
                                        </div>
                                        <span className="font-medium text-stone-900 shrink-0">{fmt(c.amount)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {editing && (
                <MemberModal
                    mode="edit"
                    member={member}
                    onClose={() => setEditing(false)}
                    onSave={load}
                />
            )}

            {deleting && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setDeleting(false)}>
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="font-serif font-bold text-stone-900 text-lg mb-2">Delete member?</h3>
                        <p className="text-sm text-stone-500 mb-6">
                            This will permanently remove <strong>{member.full_name}</strong> from the register. This cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors">
                                Yes, delete
                            </button>
                            <button onClick={() => setDeleting(false)} className="px-5 py-2.5 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
