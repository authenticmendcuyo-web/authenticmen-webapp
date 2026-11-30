export type Role = 'super_admin' | 'coordinator' | 'viewer';

// Dominion City's foundational discipleship trainings.
export type Training = 'DCA' | 'DLI' | 'Encounter';

export type Member = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  dob: string | null;
  marital_status: string;
  anniversary: string | null;
  area: string | null;
  occupation: string | null;
  business_name: string | null;
  business_services: string | null;
  department: string | null;
  genotype: string | null;
  blood_group: string | null;
  photo_url: string | null;
  status: 'New' | 'Active' | 'Visitor' | 'Inactive';
  date_joined: string;
  notes: string | null;
  source: 'self' | 'admin';
  trainings: Training[];
  created_at: string;
};

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: Role;
  created_at: string;
};

export type CreateAdminInput = {
  firstName: string;
  lastName?: string;
  email: string;
  role: Role;
};

export type RegisterInput = {
  fullName: string;
  phone: string;
  email?: string;
  dob?: string;
  maritalStatus?: string;
  anniversary?: string;
  area?: string;
  occupation?: string;
  businessName?: string;
  businessServices?: string;
  department?: string;
  genotype?: string;
  bloodGroup?: string;
  trainings?: Training[];
  photoUrl?: string;
  accessCode: string; // checked on the server (REGISTRATION_ACCESS_CODE)
  website?: string; // honeypot
};

// ── Contributions ──────────────────────────────────────────────────────────────

export type ContributionEventType = 'burial' | 'wedding' | 'other';

export type ContributionEvent = {
  id: string;
  name: string;           // e.g. "Burial — Bro. Emeka Obi's father"
  type: ContributionEventType;
  date: string;           // ISO date
  description: string | null;
  created_at: string;
};

export type Contribution = {
  id: string;
  member_id: string;
  type: 'monthly' | 'event';
  amount: number;
  month: string | null;      // 'YYYY-MM' for monthly contributions
  event_id: string | null;   // for event contributions
  notes: string | null;
  created_at: string;
};

export type MemberMonthlyStatus = {
  member: Member;
  paid: boolean;
  contribution: Contribution | null;
};

export type EventWithTotal = ContributionEvent & {
  total: number;
  contributorCount: number;
};

export type EventDetail = {
  event: ContributionEvent;
  contributions: (Contribution & { member: Member })[];
  total: number;
};

export type MemberContributions = {
  monthly: Contribution[];
  events: (Contribution & { event: ContributionEvent })[];
};

// ── Ongoing projects ──────────────────────────────────────────────────────────────

export type ProjectStatus = 'planning' | 'in_progress' | 'completed';

export type Project = {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  target_date: string | null; // ISO date, optional
  image_url: string | null;
  created_at: string;
};

export type ProjectInput = Pick<Project, 'name' | 'description' | 'status' | 'target_date' | 'image_url'>;

// ── Upcoming events (fellowship gatherings, distinct from contribution events) ────

export type FellowshipEvent = {
  id: string;
  name: string;         // admin label only — not shown publicly
  image_url: string | null;
  created_at: string;
};

export type FellowshipEventInput = Pick<FellowshipEvent, 'name' | 'image_url'>;

// ── Feedback forms ─────────────────────────────────────────────────────────────────
// An admin creates a titled form (e.g. "Men's Sunday", "Men's Sport") and shares its
// public link; every response submitted through that link is grouped under it.

export type FeedbackForm = {
  id: string;
  title: string;
  meeting_date: string | null; // the date of the meeting this form gathers feedback on
  created_at: string;
};

export type FeedbackFormWithCount = FeedbackForm & { responseCount: number };

export type FeedbackResponse = {
  id: string;
  form_id: string;
  name: string | null;
  rating: number | null; // 1–5 overall rating of the meeting
  message: string;
  created_at: string;
};

// ── Photo gallery ────────────────────────────────────────────────────────────────
// Public read (landing page + /gallery); coordinator+ upload/delete from admin.

export type GalleryPhoto = {
  id: string;
  url: string;
  path: string | null; // storage object path within the 'gallery' bucket; null for seeded/legacy photos
  alt: string;
  created_at: string;
};

// ── Teachings ────────────────────────────────────────────────────────────────────
// Public written recaps of the daily Zoom teaching. Public read, coordinator+ write.

export type Teaching = {
  id: string;
  title: string;
  teaching_date: string; // ISO date of the session
  speaker: string | null;
  summary: string;       // written recap, may be multiple paragraphs
  recording_url: string | null;
  series: string | null;       // e.g. "Men of Purpose" — groups multi-part teachings together
  series_order: number | null; // part number within the series, for ordering
  created_at: string;
};

export type TeachingInput = Pick<Teaching, 'title' | 'teaching_date' | 'speaker' | 'summary' | 'recording_url' | 'series' | 'series_order'>;

// ── Sermons ─────────────────────────────────────────────────────────────────────
// The pastor's audio message (from the church Telegram group) → transcript →
// AI summary draft → published as a Teaching. Admin-only; audio is private.

export type SermonStatus = 'uploaded' | 'transcribing' | 'transcribed' | 'failed';

export type Sermon = {
  id: string;
  title: string;
  preached_on: string;          // ISO date the message was preached
  speaker: string | null;
  audio_path: string | null;    // private 'sermon-audio' bucket path; null once deleted after publishing
  audio_name: string | null;
  audio_size: number | null;
  status: SermonStatus;
  transcript_job_id: string | null;
  transcript: string | null;
  duration_seconds: number | null;
  error: string | null;
  summary_draft: string | null; // markdown; edited by an admin before publishing
  suggested_title: string | null;
  scriptures: string[];
  teaching_id: string | null;   // set once published to /teachings
  created_at: string;
};

export type SermonInput = Pick<Sermon, 'title' | 'preached_on' | 'speaker'>;

// ── Nuggets ─────────────────────────────────────────────────────────────────────
// Short quotes from a sermon or a published teaching (up to 15 per message),
// shared in the WhatsApp group as image cards rendered at /api/nuggets/[id]/card.
// Not tied to a day — the admin picks which to post, and when.

// The two card designs, alternated between posts.
export type NuggetDesign = 'dark' | 'light';

export type Nugget = {
  id: string;
  sermon_id: string | null;
  quote: string;
  scripture: string | null;
  speaker: string | null;
  sermon_title: string | null;  // the message title — the sermon's or the teaching's
  design: NuggetDesign;
  photo_url: string | null;     // null = built-in Pastor Emeka (blue suit), a BUILT_IN_PHOTOS value = another built-in, 'none' = no photo, else a library photo URL
  shared_at: string | null;
  created_at: string;
  teaching_id?: string | null;  // set when made from a teaching; for sermon nuggets, the sermon's published teaching (joined in)
};

// What the public teaching page sees: only nuggets an admin has shared.
export type PublicNugget = Pick<Nugget, 'id' | 'quote' | 'scripture'>;

// photo_url values for the other built-in Pastor Emeka photos (the default,
// blue suit, is null).
export const BUILT_IN_PHOTOS = { grey: 'builtin:grey', smile: 'builtin:smile' } as const;
export type BuiltInPhoto = keyof typeof BUILT_IN_PHOTOS;

export type NuggetInput = Pick<Nugget, 'quote' | 'scripture'> & { photo_url?: string | null; design?: NuggetDesign };

// Preacher photos for the nugget cards — ideally PNG cut-outs with a
// transparent background. Stored in the public 'gallery' bucket.
export type NuggetPhoto = {
  id: string;
  url: string;
  label: string | null;
  width: number;
  height: number;
  created_at: string;
};

// ── Prayer & testimony ──────────────────────────────────────────────────────────
// Public submissions to the pastoral team. Public insert only, no public read —
// same shape as feedback_responses.

export type PrayerRequestType = 'prayer' | 'testimony';

export type PrayerRequestInput = {
  type: PrayerRequestType;
  fullName: string;
  email?: string;
  phone?: string;
  branch?: string;      // one of the 8 DC Akwa Ibom assemblies, optional
  message: string;
  shareTestimony?: boolean; // only meaningful when type === 'testimony'
  website?: string;     // honeypot
};

// ── Attendance ───────────────────────────────────────────────────────────────────

export type AttendanceStatus = 'present' | 'absent' | 'excused';

export type AttendanceSession = {
  id: string;
  name: string;   // e.g. "Sunday Service" or "Men's Sunday"
  date: string;   // ISO date
  created_at: string;
};

export type AttendanceRecord = {
  id: string;
  session_id: string;
  member_id: string;
  status: AttendanceStatus;
  created_at: string;
};

export type MemberAttendanceStatus = {
  member: Member;
  status: AttendanceStatus;
  record: AttendanceRecord | null;
};

export type SessionWithStats = AttendanceSession & {
  presentCount: number;
  totalMembers: number;
};

// ── Data Layer Interface ───────────────────────────────────────────────────────

// What the admin can tweak on a birthday flyer; the photo always comes from the record.
export type BirthdayFlyerInput = {
  name: string;     // the name line, e.g. "Bro. Emeka Obi"
  tagline: string;  // small caps line top-left
  date: string;     // 'YYYY-MM-DD' of the birthday being celebrated
};

export interface DataLayer {
  // Public (no auth)
  registerMember(input: RegisterInput): Promise<{ ok: boolean; error?: string }>;
  /** Public form passes the access code; signed-in admins are recognised by their session. */
  uploadMemberPhoto(file: File, accessCode?: string): Promise<string>;

  // Members (admin)
  listMembers(): Promise<Member[]>;
  getMember(id: string): Promise<Member | null>;
  addMember(input: Partial<Member> & { full_name: string; phone: string }): Promise<Member>;
  updateMember(id: string, patch: Partial<Member>): Promise<Member>;
  deleteMember(id: string): Promise<void>;
  subscribeToMembers(onChange: () => void): () => void;

  // Auth
  signIn(email: string, password: string): Promise<{ ok: boolean; error?: string }>;
  signOut(): Promise<void>;
  getSession(): Promise<Profile | null>;
  updatePassword(password: string): Promise<{ ok: boolean; error?: string }>;

  // Admin management
  listAdmins(): Promise<Profile[]>;
  createAdmin(input: CreateAdminInput): Promise<{ ok: boolean; error?: string }>;
  deleteAdmin(id: string): Promise<void>;
  setRole(id: string, role: Role): Promise<void>;

  // Contributions — monthly
  getMonthlyAmount(): Promise<number>;
  setMonthlyAmount(amount: number): Promise<void>;
  getMonthlyStatus(month: string): Promise<MemberMonthlyStatus[]>;
  recordMonthlyPayment(memberId: string, month: string, amount: number, notes?: string): Promise<Contribution>;
  deleteContribution(id: string): Promise<void>;

  // Contributions — events
  listContributionEvents(): Promise<EventWithTotal[]>;
  createContributionEvent(input: Pick<ContributionEvent, 'name' | 'type' | 'date' | 'description'>): Promise<ContributionEvent>;
  getEventDetail(eventId: string): Promise<EventDetail>;
  recordEventContribution(eventId: string, memberId: string, amount: number, notes?: string): Promise<Contribution>;

  // Contributions — per member (for the member detail page)
  getMemberContributions(memberId: string): Promise<MemberContributions>;

  // Attendance
  listAttendanceSessions(): Promise<SessionWithStats[]>;
  createAttendanceSession(input: Pick<AttendanceSession, 'name' | 'date'>): Promise<AttendanceSession>;
  getAttendanceStatus(sessionId: string): Promise<MemberAttendanceStatus[]>;
  markAttendance(sessionId: string, memberId: string, status: AttendanceStatus): Promise<AttendanceRecord>;

  // Ongoing projects — public read (landing page), coordinator+ write
  listProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
  createProject(input: ProjectInput): Promise<Project>;
  updateProject(id: string, patch: Partial<ProjectInput>): Promise<Project>;
  deleteProject(id: string): Promise<void>;

  // Upcoming events — public read (landing page), coordinator+ write
  listFellowshipEvents(): Promise<FellowshipEvent[]>;
  getFellowshipEvent(id: string): Promise<FellowshipEvent | null>;
  createFellowshipEvent(input: FellowshipEventInput): Promise<FellowshipEvent>;
  updateFellowshipEvent(id: string, patch: Partial<FellowshipEventInput>): Promise<FellowshipEvent>;
  deleteFellowshipEvent(id: string): Promise<void>;

  // Shared image upload — stores to the public 'gallery' Storage bucket, returns its URL.
  // Used for project/event cover images (and anywhere else a single image is needed).
  uploadImage(file: File): Promise<string>;

  // Feedback forms — admin creates/reads; public reads a single form's title and submits responses
  listFeedbackForms(): Promise<FeedbackFormWithCount[]>;
  createFeedbackForm(input: { title: string; meetingDate?: string }): Promise<FeedbackForm>;
  deleteFeedbackForm(id: string): Promise<void>;
  getFeedbackForm(id: string): Promise<FeedbackForm | null>;
  listFeedbackResponses(formId: string): Promise<FeedbackResponse[]>;
  submitFeedbackResponse(formId: string, input: { name?: string; message: string; rating?: number }): Promise<{ ok: boolean; error?: string }>;

  // Prayer & testimony — public submit only, no public read
  submitPrayerRequest(input: PrayerRequestInput): Promise<{ ok: boolean; error?: string }>;

  // Photo gallery — public read, coordinator+ upload/delete
  listGalleryPhotos(): Promise<GalleryPhoto[]>;
  uploadGalleryPhoto(file: File, alt?: string): Promise<GalleryPhoto>;
  deleteGalleryPhoto(id: string): Promise<void>;

  // Teachings — public read, coordinator+ write
  listTeachings(): Promise<Teaching[]>;
  getTeaching(id: string): Promise<Teaching | null>;
  createTeaching(input: TeachingInput): Promise<Teaching>;
  updateTeaching(id: string, patch: Partial<TeachingInput>): Promise<Teaching>;
  deleteTeaching(id: string): Promise<void>;

  // Sermons — admin-only. Transcription runs server-side; the summary is
  // drafted by hand in claude.ai (see lib/sermons/prompt.ts) and pasted back.
  listSermons(): Promise<Sermon[]>;
  getSermon(id: string): Promise<Sermon | null>;
  uploadSermon(file: File, input: SermonInput): Promise<Sermon>;
  updateSermon(id: string, patch: Partial<SermonInput> & { summary_draft?: string | null }): Promise<Sermon>;
  deleteSermon(id: string): Promise<void>;
  getSermonAudioUrl(id: string): Promise<string | null>;
  startSermonTranscription(id: string): Promise<Sermon>;
  refreshSermonTranscription(id: string): Promise<Sermon>; // polls the transcription service
  publishSermon(id: string, input: TeachingInput): Promise<Teaching>;

  // Birthday flyer — a PNG rendered server-side from the member's record + photo.
  birthdayFlyer(memberId: string, input: BirthdayFlyerInput): Promise<Blob>;

  // Nuggets — admin-only; the card image itself is rendered server-side.
  listNuggets(): Promise<Nugget[]>;                           // newest message first, in creation order
  listSermonNuggets(sermonId: string): Promise<Nugget[]>;
  createSermonNuggets(sermonId: string, items: NuggetInput[]): Promise<Nugget[]>;
  // A teaching's nuggets — made from it directly, or from the sermon published as it
  listTeachingNuggets(teachingId: string): Promise<Nugget[]>;
  createTeachingNuggets(teachingId: string, items: NuggetInput[]): Promise<Nugget[]>;
  updateNugget(id: string, patch: Partial<NuggetInput>): Promise<Nugget>;
  deleteNugget(id: string): Promise<void>;
  markNuggetShared(id: string): Promise<void>;
  listNuggetPhotos(): Promise<NuggetPhoto[]>;
  // Public: a published teaching's shared nuggets, plus how many are not shared yet
  getTeachingNuggets(teachingId: string): Promise<{ nuggets: PublicNugget[]; upcoming: number }>;
  addNuggetPhoto(file: File, label?: string): Promise<NuggetPhoto>;
  deleteNuggetPhoto(id: string): Promise<void>;
}
