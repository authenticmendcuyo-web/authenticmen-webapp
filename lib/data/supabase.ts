import { supabase } from '@/lib/supabase/client';
import { registerMemberAction, createAdminAction, deleteAdminAction, uploadMemberPhotoAction } from './actions';
import type {
  AttendanceRecord, AttendanceSession, Contribution, ContributionEvent, DataLayer, Member, Profile,
  Project, FellowshipEvent, FeedbackForm, FeedbackResponse, GalleryPhoto,
  Teaching, PrayerRequestInput, Sermon, Nugget, NuggetPhoto, PublicNugget,
} from './types';

// Nugget rows come back with their sermon's teaching_id joined in; flatten it
// (a nugget made straight from a teaching already has its own).
const NUGGET_SELECT = '*, sermon:sermons(teaching_id)';
type NuggetRow = Nugget & { sermon?: { teaching_id: string | null } | null };
const flattenNuggets = (rows: NuggetRow[]): Nugget[] =>
  rows.map(({ sermon, ...n }) => ({ ...n, teaching_id: n.teaching_id ?? sermon?.teaching_id ?? null }));

// One insert gets one now() for every row; a millisecond apart keeps the
// nuggets in Claude's order when sorted by created_at.
const stamp = (i: number) => new Date(Date.now() + i).toISOString();

export function imageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { reject(new Error('That file is not an image.')); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

// Sermon steps that need server secrets (transcription) go through
// app/api/sermons/[id]/[step], which re-checks the caller's role from their token.
async function sermonStep(id: string, step: 'transcribe' | 'refresh'): Promise<Sermon> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not signed in.');
  const res = await fetch(`/api/sermons/${id}/${step}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${session.access_token}` },
  });
  const body = await res.json().catch(() => ({ error: 'Something went wrong.' }));
  if (!res.ok) throw new Error(body.error || 'Something went wrong.');
  return body as Sermon;
}

export const supabaseDataLayer: DataLayer = {
  // ── Public registration — server action, service-role, bypasses RLS ────────────
  async uploadMemberPhoto(file: File, accessCode?: string) {
    const formData = new FormData();
    formData.append('file', file);
    if (accessCode) formData.append('accessCode', accessCode);
    const { data: { session } } = await supabase.auth.getSession();
    if (session) formData.append('callerToken', session.access_token);
    const result = await uploadMemberPhotoAction(formData);
    if (!result.url) throw new Error(result.error || 'Upload failed.');
    return result.url;
  },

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

  // ── Ongoing projects — public (anon) select, coordinator+ write ────────────────
  async listProjects() {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data as Project[];
  },

  async getProject(id) {
    const { data, error } = await supabase.from('projects').select('*').eq('id', id).single();
    if (error) return null;
    return data as Project;
  },

  async createProject(input) {
    const { data, error } = await supabase.from('projects').insert(input).select().single();
    if (error) throw error;
    return data as Project;
  },

  async updateProject(id, patch) {
    const { data, error } = await supabase.from('projects').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as Project;
  },

  async deleteProject(id) {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
  },

  // ── Upcoming events — public (anon) select, coordinator+ write ─────────────────
  async listFellowshipEvents() {
    const { data, error } = await supabase.from('fellowship_events').select('*').order('created_at', { ascending: true });
    if (error) throw error;
    return data as FellowshipEvent[];
  },

  async getFellowshipEvent(id) {
    const { data, error } = await supabase.from('fellowship_events').select('*').eq('id', id).single();
    if (error) return null;
    return data as FellowshipEvent;
  },

  async createFellowshipEvent(input) {
    const { data, error } = await supabase.from('fellowship_events').insert(input).select().single();
    if (error) throw error;
    return data as FellowshipEvent;
  },

  async updateFellowshipEvent(id, patch) {
    const { data, error } = await supabase.from('fellowship_events').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as FellowshipEvent;
  },

  async deleteFellowshipEvent(id) {
    const { error } = await supabase.from('fellowship_events').delete().eq('id', id);
    if (error) throw error;
  },

  // ── Feedback forms — admin manages; anon can read a form's title and insert responses ──
  async listFeedbackForms() {
    const [{ data: forms, error: formErr }, { data: responses, error: respErr }] = await Promise.all([
      supabase.from('feedback_forms').select('*').order('created_at', { ascending: false }),
      supabase.from('feedback_responses').select('form_id'),
    ]);
    if (formErr) throw formErr;
    if (respErr) throw respErr;

    return (forms as FeedbackForm[]).map((f) => ({
      ...f,
      responseCount: (responses as { form_id: string }[]).filter((r) => r.form_id === f.id).length,
    }));
  },

  async createFeedbackForm(input) {
    const { data, error } = await supabase
      .from('feedback_forms')
      .insert({ title: input.title, meeting_date: input.meetingDate || null })
      .select()
      .single();
    if (error) throw error;
    return data as FeedbackForm;
  },

  async deleteFeedbackForm(id) {
    const { error } = await supabase.from('feedback_forms').delete().eq('id', id);
    if (error) throw error;
  },

  async getFeedbackForm(id) {
    const { data, error } = await supabase.from('feedback_forms').select('*').eq('id', id).single();
    if (error) return null;
    return data as FeedbackForm;
  },

  async listFeedbackResponses(formId) {
    const { data, error } = await supabase
      .from('feedback_responses')
      .select('*')
      .eq('form_id', formId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as FeedbackResponse[];
  },

  async submitFeedbackResponse(formId, input) {
    if (!input.message?.trim()) return { ok: false, error: 'Feedback message is required.' };
    const { error } = await supabase.from('feedback_responses').insert({
      form_id: formId,
      name: input.name?.trim() || null,
      rating: input.rating ?? null,
      message: input.message.trim(),
    });
    if (error) {
      console.error('submitFeedbackResponse failed:', error);
      return { ok: false, error: 'Something went wrong. Please try again.' };
    }
    return { ok: true };
  },

  // ── Prayer & testimony — public insert only, no public read ────────────────────
  async submitPrayerRequest(input: PrayerRequestInput) {
    if (input.website) return { ok: true }; // honeypot — silently no-op
    if (!input.fullName?.trim()) return { ok: false, error: 'Full name is required.' };
    if (!input.message?.trim()) return { ok: false, error: 'Please share what\'s on your heart.' };

    const { error } = await supabase.from('prayer_requests').insert({
      type: input.type,
      full_name: input.fullName.trim(),
      email: input.email?.trim() || null,
      phone: input.phone?.trim() || null,
      branch: input.branch || null,
      message: input.message.trim(),
      share_testimony: input.type === 'testimony' ? !!input.shareTestimony : false,
    });
    if (error) {
      console.error('submitPrayerRequest failed:', error);
      return { ok: false, error: 'Something went wrong. Please try again.' };
    }
    return { ok: true };
  },

  // ── Photo gallery — public read, coordinator+ upload/delete via Storage ────────
  async listGalleryPhotos() {
    const { data, error } = await supabase.from('gallery_photos').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data as GalleryPhoto[];
  },

  async uploadGalleryPhoto(file, alt) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadErr } = await supabase.storage.from('gallery').upload(path, file);
    if (uploadErr) throw uploadErr;

    const { data: pub } = supabase.storage.from('gallery').getPublicUrl(path);

    const { data, error } = await supabase
      .from('gallery_photos')
      .insert({ url: pub.publicUrl, path, alt: alt?.trim() || 'Authentic Men fellowship photo' })
      .select()
      .single();
    if (error) throw error;
    return data as GalleryPhoto;
  },

  async deleteGalleryPhoto(id) {
    const { data: photo } = await supabase.from('gallery_photos').select('path').eq('id', id).single();
    if (photo?.path) {
      await supabase.storage.from('gallery').remove([photo.path]);
    }
    const { error } = await supabase.from('gallery_photos').delete().eq('id', id);
    if (error) throw error;
  },

  // ── Shared image upload — stores to the public 'gallery' Storage bucket ────────
  async uploadImage(file) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('gallery').upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from('gallery').getPublicUrl(path);
    return data.publicUrl;
  },

  // ── Teachings — public (anon) select, coordinator+ write ───────────────────────
  async listTeachings() {
    const { data, error } = await supabase.from('teachings').select('*').order('teaching_date', { ascending: false });
    if (error) throw error;
    return data as Teaching[];
  },

  async getTeaching(id) {
    const { data, error } = await supabase.from('teachings').select('*').eq('id', id).single();
    if (error) return null;
    return data as Teaching;
  },

  async createTeaching(input) {
    const { data, error } = await supabase.from('teachings').insert(input).select().single();
    if (error) throw error;
    return data as Teaching;
  },

  async updateTeaching(id, patch) {
    const { data, error } = await supabase.from('teachings').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as Teaching;
  },

  async deleteTeaching(id) {
    const { error } = await supabase.from('teachings').delete().eq('id', id);
    if (error) throw error;
  },

  // ── Sermons — admin-only; audio lives in the private 'sermon-audio' bucket ─────
  async listSermons() {
    const { data, error } = await supabase
      .from('sermons')
      .select('*')
      .order('preached_on', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Sermon[];
  },

  async getSermon(id) {
    const { data, error } = await supabase.from('sermons').select('*').eq('id', id).single();
    if (error) return null;
    return data as Sermon;
  },

  async uploadSermon(file, input) {
    const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
    const path = `${input.preached_on}-${crypto.randomUUID()}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('sermon-audio')
      .upload(path, file, { contentType: file.type || 'audio/mpeg' });
    if (uploadErr) throw uploadErr;

    const { data, error } = await supabase
      .from('sermons')
      .insert({ ...input, audio_path: path, audio_name: file.name, audio_size: file.size })
      .select()
      .single();
    if (error) {
      await supabase.storage.from('sermon-audio').remove([path]);
      throw error;
    }
    return data as Sermon;
  },

  async updateSermon(id, patch) {
    const { data, error } = await supabase.from('sermons').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as Sermon;
  },

  async deleteSermon(id) {
    const { data: sermon } = await supabase.from('sermons').select('audio_path').eq('id', id).single();
    const { error } = await supabase.from('sermons').delete().eq('id', id);
    if (error) throw error;
    if (sermon?.audio_path) await supabase.storage.from('sermon-audio').remove([sermon.audio_path]);
  },

  async getSermonAudioUrl(id) {
    const { data: sermon } = await supabase.from('sermons').select('audio_path').eq('id', id).single();
    if (!sermon?.audio_path) return null;
    const { data } = await supabase.storage.from('sermon-audio').createSignedUrl(sermon.audio_path, 60 * 60);
    return data?.signedUrl ?? null;
  },

  startSermonTranscription: (id) => sermonStep(id, 'transcribe'),
  refreshSermonTranscription: (id) => sermonStep(id, 'refresh'),

  async publishSermon(id, input) {
    const { data: teaching, error } = await supabase.from('teachings').insert(input).select().single();
    if (error) throw error;
    const { data: sermon, error: linkErr } = await supabase
      .from('sermons')
      .update({ teaching_id: teaching.id })
      .eq('id', id)
      .select('audio_path')
      .single();
    if (linkErr) throw linkErr;

    // Free up storage — the original stays in the church Telegram group. The
    // teaching is already live, so a failed clean-up shouldn't fail the publish.
    if (sermon.audio_path) {
      const { error: removeErr } = await supabase.storage.from('sermon-audio').remove([sermon.audio_path]);
      if (removeErr) console.error('publishSermon: audio clean-up failed:', removeErr.message);
      else await supabase.from('sermons').update({ audio_path: null }).eq('id', id);
    }
    return teaching as Teaching;
  },

  // ── Nuggets — admin-only ────────────────────────────────────────────────────────
  async listNuggets() {
    const { data, error } = await supabase.from('nuggets').select(NUGGET_SELECT).order('created_at', { ascending: false });
    if (error) throw error;
    return flattenNuggets(data as NuggetRow[]);
  },

  async listSermonNuggets(sermonId) {
    const { data, error } = await supabase
      .from('nuggets')
      .select(NUGGET_SELECT)
      .eq('sermon_id', sermonId)
      .order('created_at');
    if (error) throw error;
    return flattenNuggets(data as NuggetRow[]);
  },

  async createSermonNuggets(sermonId, items) {
    const { data: sermon, error: readErr } = await supabase.from('sermons').select('title, speaker').eq('id', sermonId).single();
    if (readErr) throw readErr;
    const rows = items.map((n, i) => ({ ...n, sermon_id: sermonId, speaker: sermon.speaker, sermon_title: sermon.title, created_at: stamp(i) }));
    const { data, error } = await supabase.from('nuggets').insert(rows).select().order('created_at');
    if (error) throw error;
    return data as Nugget[];
  },

  async listTeachingNuggets(teachingId) {
    const { data: sermons, error: sermonErr } = await supabase.from('sermons').select('id').eq('teaching_id', teachingId);
    if (sermonErr) throw sermonErr;
    const ids = (sermons ?? []).map((s) => s.id);
    let query = supabase.from('nuggets').select(NUGGET_SELECT).order('created_at');
    query = ids.length
      ? query.or(`teaching_id.eq.${teachingId},sermon_id.in.(${ids.join(',')})`)
      : query.eq('teaching_id', teachingId);
    const { data, error } = await query;
    if (error) throw error;
    return flattenNuggets(data as NuggetRow[]);
  },

  async createTeachingNuggets(teachingId, items) {
    const { data: teaching, error: readErr } = await supabase.from('teachings').select('title, speaker').eq('id', teachingId).single();
    if (readErr) throw readErr;
    const rows = items.map((n, i) => ({ ...n, teaching_id: teachingId, speaker: teaching.speaker, sermon_title: teaching.title, created_at: stamp(i) }));
    const { data, error } = await supabase.from('nuggets').insert(rows).select().order('created_at');
    if (error) throw error;
    return data as Nugget[];
  },

  async updateNugget(id, patch) {
    const { data, error } = await supabase.from('nuggets').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as Nugget;
  },

  async deleteNugget(id) {
    const { error } = await supabase.from('nuggets').delete().eq('id', id);
    if (error) throw error;
  },

  // Drawn by app/api/members/[id]/birthday-flyer, which re-checks the caller.
  async birthdayFlyer(memberId, input) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not signed in.');
    const res = await fetch(`/api/members/${memberId}/birthday-flyer`, {
      method: 'POST',
      headers: { authorization: `Bearer ${session.access_token}`, 'content-type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error((await res.text().catch(() => '')) || 'Could not make the flyer.');
    return res.blob();
  },

  async markNuggetShared(id) {
    const { error } = await supabase.from('nuggets').update({ shared_at: new Date().toISOString() }).eq('id', id);
    if (error) throw error;
  },

  async listNuggetPhotos() {
    const { data, error } = await supabase.from('nugget_photos').select('*').order('created_at');
    if (error) throw error;
    return data as NuggetPhoto[];
  },

  async addNuggetPhoto(file, label) {
    const { width, height } = await imageSize(file);
    const url = await this.uploadImage(file);
    const { data, error } = await supabase
      .from('nugget_photos')
      .insert({ url, label: label?.trim() || null, width, height })
      .select()
      .single();
    if (error) throw error;
    return data as NuggetPhoto;
  },

  async getTeachingNuggets(teachingId) {
    const { data, error } = await supabase.rpc('teaching_nuggets', { p_teaching_id: teachingId });
    if (error) throw error;
    return data as { nuggets: PublicNugget[]; upcoming: number };
  },

  async deleteNuggetPhoto(id) {
    // The file stays in storage: cards already shared may still point at it.
    const { error } = await supabase.from('nugget_photos').delete().eq('id', id);
    if (error) throw error;
  },
};
