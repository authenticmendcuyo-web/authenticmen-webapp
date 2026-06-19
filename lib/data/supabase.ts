import { supabase } from '@/lib/supabase/client';
import { registerMemberAction, createAdminAction, deleteAdminAction } from './actions';
import type {
  AttendanceRecord, AttendanceSession, Contribution, ContributionEvent, DataLayer, Member, Profile,
} from './types';

export const supabaseDataLayer: DataLayer = {
  // ── Public registration — server action, service-role, bypasses RLS ────────────
  async registerMember(input) {
    return registerMemberAction(input);
  },

  // ── Members (admin) — authenticated client, RLS enforces role ──────────────────
  async listMembers() {
    const { data, error } = await supabase.from('members').select('*').order('full_name');
    if (error) throw error;
    return data as Member[];
  },

  async getMember(id) {
    const { data, error } = await supabase.from('members').select('*').eq('id', id).single();
    if (error) return null;
    return data as Member;
  },

  async addMember(input) {
    const { data, error } = await supabase
      .from('members')
      .insert({ ...input, source: 'admin' })
      .select()
      .single();
    if (error) throw error;
    return data as Member;
  },

  async updateMember(id, patch) {
    const { data, error } = await supabase
      .from('members')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Member;
  },

  async deleteMember(id) {
    const { error } = await supabase.from('members').delete().eq('id', id);
    if (error) throw error;
  },

  subscribeToMembers(onChange) {
    const channel = supabase
      .channel('members-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, onChange)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  },

  // ── Admin management — profiles via authenticated client (RLS), auth via server action ──
  async listAdmins() {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at');
    if (error) throw error;
    return data as Profile[];
  },

  async createAdmin(input) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return { ok: false, error: 'Not authorized.' };
    return createAdminAction(input, session.access_token);
  },

  async deleteAdmin(id) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not authorized.');
    return deleteAdminAction(id, session.access_token);
  },

  async setRole(id, role) {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', id);
    if (error) throw error;
  },

  // ── Contributions — monthly ─────────────────────────────────────────────────────
  async getMonthlyAmount() {
    const { data, error } = await supabase.from('app_settings').select('monthly_amount').eq('id', true).single();
    if (error) throw error;
    return data.monthly_amount as number;
  },

  async setMonthlyAmount(amount) {
    const { error } = await supabase.from('app_settings').update({ monthly_amount: amount }).eq('id', true);
    if (error) throw error;
  },

  async getMonthlyStatus(month) {
    const [{ data: eligible, error: membersErr }, { data: paid, error: contribErr }] = await Promise.all([
      supabase.from('members').select('*').neq('status', 'Inactive').order('full_name'),
      supabase.from('contributions').select('*').eq('type', 'monthly').eq('month', month),
    ]);
    if (membersErr) throw membersErr;
    if (contribErr) throw contribErr;

    return (eligible as Member[]).map((member) => {
      const contribution = (paid as Contribution[]).find((c) => c.member_id === member.id) ?? null;
      return { member, paid: contribution !== null, contribution };
    });
  },

  async recordMonthlyPayment(memberId, month, amount, notes) {
    const { data: existing } = await supabase
      .from('contributions')
      .select('*')
      .eq('member_id', memberId)
      .eq('type', 'monthly')
      .eq('month', month)
      .maybeSingle();
    if (existing) return existing as Contribution;

    const { data, error } = await supabase
      .from('contributions')
      .insert({ member_id: memberId, type: 'monthly', amount, month, notes: notes ?? null })
      .select()
      .single();
    if (error) throw error;
    return data as Contribution;
  },

  async deleteContribution(id) {
    const { error } = await supabase.from('contributions').delete().eq('id', id);
    if (error) throw error;
  },

  // ── Contributions — events ──────────────────────────────────────────────────────
  async listContributionEvents() {
    const [{ data: events, error: evErr }, { data: contribs, error: contribErr }] = await Promise.all([
      supabase.from('contribution_events').select('*'),
      supabase.from('contributions').select('event_id, amount').eq('type', 'event'),
    ]);
    if (evErr) throw evErr;
    if (contribErr) throw contribErr;

    return (events as ContributionEvent[])
      .map((ev) => {
        const evContribs = (contribs as { event_id: string | null; amount: number }[]).filter(
          (c) => c.event_id === ev.id
        );
        return {
          ...ev,
          total: evContribs.reduce((sum, c) => sum + c.amount, 0),
          contributorCount: evContribs.length,
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  async createContributionEvent(input) {
    const { data, error } = await supabase.from('contribution_events').insert(input).select().single();
    if (error) throw error;
    return data as ContributionEvent;
  },

  async getEventDetail(eventId) {
    const { data: event, error: evErr } = await supabase
      .from('contribution_events')
      .select('*')
      .eq('id', eventId)
      .single();
    if (evErr) throw new Error('Event not found');

    const { data: rows, error: contribErr } = await supabase
      .from('contributions')
      .select('*, member:members(*)')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });
    if (contribErr) throw contribErr;

    const enriched = rows as unknown as (Contribution & { member: Member })[];
    return {
      event: event as ContributionEvent,
      contributions: enriched,
      total: enriched.reduce((sum, c) => sum + c.amount, 0),
    };
  },

  async recordEventContribution(eventId, memberId, amount, notes) {
    const { data, error } = await supabase
      .from('contributions')
      .insert({ member_id: memberId, type: 'event', event_id: eventId, amount, notes: notes ?? null })
      .select()
      .single();
    if (error) throw error;
    return data as Contribution;
  },

  // ── Contributions — per member ───────────────────────────────────────────────────
  async getMemberContributions(memberId) {
    const [{ data: monthly, error: monthlyErr }, { data: events, error: eventsErr }] = await Promise.all([
      supabase
        .from('contributions')
        .select('*')
        .eq('member_id', memberId)
        .eq('type', 'monthly')
        .order('month', { ascending: false }),
      supabase
        .from('contributions')
        .select('*, event:contribution_events(*)')
        .eq('member_id', memberId)
        .eq('type', 'event')
        .order('created_at', { ascending: false }),
    ]);
    if (monthlyErr) throw monthlyErr;
    if (eventsErr) throw eventsErr;

    return {
      monthly: monthly as Contribution[],
      events: events as unknown as (Contribution & { event: ContributionEvent })[],
    };
  },

  // ── Attendance ───────────────────────────────────────────────────────────────────
  async listAttendanceSessions() {
    const [
      { data: sessions, error: sessErr },
      { data: records, error: recErr },
      { count: totalMembers, error: countErr },
    ] = await Promise.all([
      supabase.from('attendance_sessions').select('*'),
      supabase.from('attendance_records').select('session_id').eq('status', 'present'),
      supabase.from('members').select('*', { count: 'exact', head: true }).neq('status', 'Inactive'),
    ]);
    if (sessErr) throw sessErr;
    if (recErr) throw recErr;
    if (countErr) throw countErr;

    return (sessions as AttendanceSession[])
      .map((s) => ({
        ...s,
        presentCount: (records as { session_id: string }[]).filter((r) => r.session_id === s.id).length,
        totalMembers: totalMembers ?? 0,
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  async createAttendanceSession(input) {
    const { data, error } = await supabase.from('attendance_sessions').insert(input).select().single();
    if (error) throw error;
    return data as AttendanceSession;
  },

  async getAttendanceStatus(sessionId) {
    const [{ data: eligible, error: membersErr }, { data: records, error: recErr }] = await Promise.all([
      supabase.from('members').select('*').neq('status', 'Inactive').order('full_name'),
      supabase.from('attendance_records').select('*').eq('session_id', sessionId),
    ]);
    if (membersErr) throw membersErr;
    if (recErr) throw recErr;

    return (eligible as Member[]).map((member) => {
      const record = (records as AttendanceRecord[]).find((r) => r.member_id === member.id) ?? null;
      return { member, status: record?.status ?? ('absent' as const), record };
    });
  },

  async markAttendance(sessionId, memberId, status) {
    const { data, error } = await supabase
      .from('attendance_records')
      .upsert({ session_id: sessionId, member_id: memberId, status }, { onConflict: 'session_id,member_id' })
      .select()
      .single();
    if (error) throw error;
    return data as AttendanceRecord;
  },

  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  async signOut() {
    await supabase.auth.signOut();
  },

  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    return (profile as Profile) ?? null;
  },

  async updatePassword(password) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },
};
