import type {
  DataLayer, Member, Profile, RegisterInput,
  Contribution, ContributionEvent, AttendanceSession, AttendanceRecord,
  Project, FellowshipEvent, FeedbackForm, FeedbackResponse, GalleryPhoto,
  Teaching, PrayerRequestInput, Sermon, Nugget, NuggetPhoto,
} from './types';

const today = new Date().toISOString().split('T')[0];
const thisMonth = today.slice(0, 7);
const lastMonth = (() => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
})();
const twoMonthsAgo = (() => {
  const d = new Date();
  d.setMonth(d.getMonth() - 2);
  return d.toISOString().slice(0, 7);
})();

let members: Member[] = [
  { id: '1',  full_name: 'Chukwuemeka Obi',   phone: '08031234567', email: 'emeka@example.com',  dob: '2000-06-18', marital_status: 'Married',  anniversary: '2015-06-20', area: 'Uyo Central',     occupation: 'Civil Engineer',     business_name: 'Obi Structures Ltd',   business_services: 'Building design, structural consulting', department: 'Ushering',  genotype: 'AA', blood_group: 'O+', photo_url: null, status: 'Active',   date_joined: '2019-01-15', notes: null,                        source: 'admin', trainings: ['DCA', 'DLI', 'Encounter'], created_at: '2019-01-15T09:00:00Z' },
  { id: '2',  full_name: 'Bassey Effiong',     phone: '08055678901', email: null,                 dob: '2000-07-04', marital_status: 'Single',   anniversary: null,         area: 'Ewet Housing',    occupation: 'Software Developer', business_name: null,                   business_services: null,                                      department: null,        genotype: 'AS', blood_group: 'A+', photo_url: null, status: 'Active',   date_joined: '2020-04-10', notes: null,                        source: 'admin', trainings: ['DCA'],                     created_at: '2020-04-10T09:00:00Z' },
  { id: '3',  full_name: 'Daniel Nwachukwu',   phone: '08169012345', email: 'dan@example.com',    dob: '2000-11-22', marital_status: 'Married',  anniversary: '2018-11-03', area: 'Ikot Ekpene Rd',  occupation: 'Medical Doctor',     business_name: 'Nwachukwu Clinic',     business_services: 'General consultation, minor surgery',     department: 'Media',     genotype: 'AA', blood_group: 'B+', photo_url: null, status: 'Active',   date_joined: '2018-08-01', notes: null,                        source: 'admin', trainings: ['DCA', 'DLI'],              created_at: '2018-08-01T09:00:00Z' },
  { id: '4',  full_name: 'Samuel Udoh',        phone: '08023456789', email: null,                 dob: '2000-02-14', marital_status: 'Single',   anniversary: null,         area: 'Ring Road',       occupation: 'Student',            business_name: null,                   business_services: null,                                      department: 'Worship',   genotype: null, blood_group: null, photo_url: null, status: 'New',      date_joined: today,        notes: null,                        source: 'self',  trainings: [],                           created_at: new Date().toISOString() },
  { id: '5',  full_name: 'Emmanuel Akpan',     phone: '08037890123', email: 'emma@example.com',   dob: '2000-09-30', marital_status: 'Married',  anniversary: '2012-04-14', area: 'Itam',            occupation: 'Businessman',        business_name: 'Akpan & Sons Trading', business_services: 'Building materials supply', department: 'Finance',   genotype: 'AA', blood_group: 'O+', photo_url: null, status: 'Active',   date_joined: '2017-03-20', notes: null,                        source: 'admin', trainings: ['DCA', 'DLI', 'Encounter'], created_at: '2017-03-20T09:00:00Z' },
  { id: '6',  full_name: 'Kingsley Eze',       phone: '08145678901', email: null,                 dob: '2000-05-08', marital_status: 'Single',   anniversary: null,         area: 'Shelter Afrique', occupation: 'Accountant',         business_name: null,                   business_services: null,                                      department: null,        genotype: null, blood_group: null, photo_url: null, status: 'Visitor',  date_joined: today,        notes: 'First time visitor today',  source: 'self',  trainings: [],                           created_at: new Date().toISOString() },
  { id: '7',  full_name: 'Tochukwu Nnaji',    phone: '08062345678', email: 'tochi@example.com',  dob: '2000-12-01', marital_status: 'Married',  anniversary: '2008-08-08', area: 'Uyo Central',     occupation: 'Pastor',             business_name: null,                   business_services: null,                                      department: 'Leadership',genotype: 'AA', blood_group: 'A+', photo_url: null, status: 'Active',   date_joined: '2015-01-05', notes: null,                        source: 'admin', trainings: ['DCA', 'DLI', 'Encounter'], created_at: '2015-01-05T09:00:00Z' },
  { id: '8',  full_name: 'Obinna Okafor',      phone: '08089012345', email: null,                 dob: '2000-08-19', marital_status: 'Single',   anniversary: null,         area: 'Aka Rd',          occupation: 'Graphic Designer',   business_name: 'Pixel Studio',         business_services: 'Logo design, photography, flyers', department: 'Media',     genotype: 'AS', blood_group: 'B+', photo_url: null, status: 'Active',   date_joined: '2021-09-12', notes: null,                        source: 'admin', trainings: ['DCA'],                     created_at: '2021-09-12T09:00:00Z' },
  { id: '9',  full_name: 'Ifeanyi Nwosu',      phone: '08011234567', email: 'iffy@example.com',   dob: '2000-04-25', marital_status: 'Divorced', anniversary: null,         area: 'Nung Udoe',       occupation: 'Teacher',            business_name: null,                   business_services: null,                                      department: null,        genotype: null, blood_group: null, photo_url: null, status: 'Inactive', date_joined: '2019-06-15', notes: 'Moved zones',               source: 'admin', trainings: [],                           created_at: '2019-06-15T09:00:00Z' },
  { id: '10', full_name: 'Michael Ihejirika', phone: '08078901234', email: null,                 dob: '2000-01-17', marital_status: 'Married',  anniversary: '2014-02-14', area: 'Ikot Ekan',       occupation: 'Lawyer',             business_name: 'Ihejirika & Co.',      business_services: 'Land documentation, legal advisory', department: 'Ushering',  genotype: 'AA', blood_group: 'O-', photo_url: null, status: 'Active',   date_joined: '2016-11-20', notes: null,                        source: 'admin', trainings: ['DCA', 'DLI'],              created_at: '2016-11-20T09:00:00Z' },
];

let admins: Profile[] = [
  { id: 'a1', email: 'pastor@dominioncity.cc', full_name: 'Pastor Tochukwu Nnaji', role: 'super_admin', created_at: '2019-01-10T09:00:00Z' },
  { id: 'a2', email: 'coord@dominioncity.cc',  full_name: 'Emeka Obi',             role: 'coordinator', created_at: '2020-03-02T09:00:00Z' },
  { id: 'a3', email: 'view@dominioncity.cc',   full_name: 'Bassey Effiong',        role: 'viewer',      created_at: '2021-07-18T09:00:00Z' },
];

// ── Contribution data ──────────────────────────────────────────────────────────

let monthlyAmount = 1000;

let contributionEvents: ContributionEvent[] = [
  {
    id: 'ev1',
    name: "Burial — Bro. Emeka Obi's father",
    type: 'burial',
    date: `${lastMonth}-15`,
    description: 'Father of Bro. Chukwuemeka Obi. Contributions for funeral support.',
    created_at: `${lastMonth}-10T09:00:00Z`,
  },
  {
    id: 'ev2',
    name: "Wedding — Bro. Obinna Okafor",
    type: 'wedding',
    date: `${thisMonth}-22`,
    description: "Bro. Obinna's upcoming wedding. Let's support him!",
    created_at: `${thisMonth}-01T09:00:00Z`,
  },
];

// Contributions for monthly (this month and last) + both events
let contributions: Contribution[] = [
  // ── Last month — mostly paid ──────────────────────────────────────────────
  { id: 'c1',  member_id: '1',  type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:00:00Z` },
  { id: 'c2',  member_id: '2',  type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:10:00Z` },
  { id: 'c3',  member_id: '3',  type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:15:00Z` },
  { id: 'c4',  member_id: '5',  type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:20:00Z` },
  { id: 'c5',  member_id: '7',  type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:25:00Z` },
  { id: 'c6',  member_id: '8',  type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:30:00Z` },
  { id: 'c7',  member_id: '10', type: 'monthly', amount: 1000, month: lastMonth, event_id: null, notes: null, created_at: `${lastMonth}-04T10:35:00Z` },
  // ── Two months ago — fully settled ───────────────────────────────────────
  { id: 'c8',  member_id: '1',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:00:00Z` },
  { id: 'c9',  member_id: '2',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:05:00Z` },
  { id: 'c10', member_id: '3',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:10:00Z` },
  { id: 'c11', member_id: '5',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:15:00Z` },
  { id: 'c12', member_id: '7',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:20:00Z` },
  { id: 'c13', member_id: '8',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:25:00Z` },
  { id: 'c14', member_id: '10', type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:30:00Z` },
  { id: 'c15', member_id: '4',  type: 'monthly', amount: 1000, month: twoMonthsAgo, event_id: null, notes: null, created_at: `${twoMonthsAgo}-05T09:35:00Z` },
  // ── This month — partially paid ───────────────────────────────────────────
  { id: 'c16', member_id: '1',  type: 'monthly', amount: 1000, month: thisMonth, event_id: null, notes: null, created_at: `${today}T08:30:00Z` },
  { id: 'c17', member_id: '3',  type: 'monthly', amount: 1000, month: thisMonth, event_id: null, notes: null, created_at: `${today}T08:45:00Z` },
  { id: 'c18', member_id: '7',  type: 'monthly', amount: 1000, month: thisMonth, event_id: null, notes: null, created_at: `${today}T09:00:00Z` },
  // ── Event ev1 (burial) contributions ──────────────────────────────────────
  { id: 'ce1', member_id: '1',  type: 'event', amount: 2000, month: null, event_id: 'ev1', notes: null,              created_at: `${lastMonth}-11T10:00:00Z` },
  { id: 'ce2', member_id: '2',  type: 'event', amount: 1500, month: null, event_id: 'ev1', notes: null,              created_at: `${lastMonth}-11T10:10:00Z` },
  { id: 'ce3', member_id: '3',  type: 'event', amount: 2000, month: null, event_id: 'ev1', notes: null,              created_at: `${lastMonth}-11T10:20:00Z` },
  { id: 'ce4', member_id: '5',  type: 'event', amount: 3000, month: null, event_id: 'ev1', notes: 'On behalf of family', created_at: `${lastMonth}-12T09:00:00Z` },
  { id: 'ce5', member_id: '7',  type: 'event', amount: 2000, month: null, event_id: 'ev1', notes: null,              created_at: `${lastMonth}-12T09:30:00Z` },
  { id: 'ce6', member_id: '8',  type: 'event', amount: 1000, month: null, event_id: 'ev1', notes: null,              created_at: `${lastMonth}-13T11:00:00Z` },
  // ── Event ev2 (wedding) contributions ─────────────────────────────────────
  { id: 'ce7', member_id: '1',  type: 'event', amount: 5000, month: null, event_id: 'ev2', notes: null,              created_at: `${thisMonth}-03T10:00:00Z` },
  { id: 'ce8', member_id: '5',  type: 'event', amount: 3000, month: null, event_id: 'ev2', notes: null,              created_at: `${thisMonth}-03T10:15:00Z` },
  { id: 'ce9', member_id: '7',  type: 'event', amount: 5000, month: null, event_id: 'ev2', notes: null,              created_at: `${thisMonth}-04T09:00:00Z` },
];

// ── Attendance data ──────────────────────────────────────────────────────────────

let attendanceSessions: AttendanceSession[] = [
  { id: 'as1', name: 'Sunday Service', date: `${lastMonth}-07`, created_at: `${lastMonth}-07T07:00:00Z` },
  { id: 'as2', name: 'Sunday Service', date: today,             created_at: `${today}T07:00:00Z` },
];

let attendanceRecords: AttendanceRecord[] = [
  { id: 'ar1', session_id: 'as1', member_id: '1',  status: 'present', created_at: `${lastMonth}-07T08:10:00Z` },
  { id: 'ar2', session_id: 'as1', member_id: '2',  status: 'present', created_at: `${lastMonth}-07T08:12:00Z` },
  { id: 'ar3', session_id: 'as1', member_id: '3',  status: 'excused', created_at: `${lastMonth}-07T08:15:00Z` },
  { id: 'ar4', session_id: 'as1', member_id: '5',  status: 'present', created_at: `${lastMonth}-07T08:20:00Z` },
  { id: 'ar5', session_id: 'as1', member_id: '7',  status: 'present', created_at: `${lastMonth}-07T08:25:00Z` },
  { id: 'ar6', session_id: 'as1', member_id: '8',  status: 'absent',  created_at: `${lastMonth}-07T08:30:00Z` },
  { id: 'ar7', session_id: 'as1', member_id: '10', status: 'present', created_at: `${lastMonth}-07T08:35:00Z` },
];

// ── Ongoing projects ───────────────────────────────────────────────────────────

let projects: Project[] = [
  {
    id: 'pr1',
    name: 'Widows & Orphans Support Fund',
    description: 'A standing fund the brotherhood contributes to, providing monthly upkeep support to widows and orphans connected to Dominion City Uyo.',
    status: 'in_progress',
    target_date: null,
    image_url: '/authentic4.jpg',
    created_at: '2025-11-01T09:00:00Z',
  },
  {
    id: 'pr2',
    name: 'Men"s Skills & Trade Directory',
    description: 'Building an internal directory of every brother"s trade, business, or profession so the fellowship can recommend and support one another"s work first.',
    status: 'planning',
    target_date: null,
    image_url: null,
    created_at: '2026-05-20T09:00:00Z',
  },
];

// ── Upcoming events ────────────────────────────────────────────────────────────

let fellowshipEvents: FellowshipEvent[] = [
  {
    id: "fe1",
    name: "Men\"s Sunday",
    image_url: "/authenticmen10.jpeg",
    created_at: "2026-06-01T09:00:00Z",
  },
];

// ── Feedback forms ─────────────────────────────────────────────────────────────

let feedbackForms: FeedbackForm[] = [
  { id: 'ff1', title: 'Men"s Sunday', meeting_date: '2026-05-31', created_at: '2026-05-01T09:00:00Z' },
  { id: 'ff2', title: 'Men"s Sport', meeting_date: '2026-06-06', created_at: '2026-06-01T09:00:00Z' },
];

let feedbackResponses: FeedbackResponse[] = [
  { id: 'fr1', form_id: 'ff1', name: 'Daniel Nwachukwu', rating: 5, message: 'Men"s Sunday last month really blessed me — the teaching on purpose hit home. Keep it up.', created_at: '2026-06-18T10:00:00Z' },
  { id: 'fr2', form_id: 'ff1', name: 'Kingsley Eze', rating: 3, message: 'Sound was a bit low at the back during the last gathering — might be worth checking the speakers.', created_at: '2026-06-13T10:00:00Z' },
  { id: 'fr3', form_id: 'ff2', name: 'Obinna Okafor', rating: 5, message: 'Loved the brotherhood at the last football tournament. Looking forward to more outdoor fellowship.', created_at: '2026-06-06T10:00:00Z' },
];

// ── Photo gallery ─────────────────────────────────────────────────────────────

let galleryPhotos: GalleryPhoto[] = [
  { id: 'gp1', url: '/authentic2.jpg', path: null, alt: 'Authentic Men in worship, hands raised', created_at: '2025-01-01T09:00:00Z' },
  { id: 'gp2', url: '/authenticmen10.jpeg', path: null, alt: 'Brothers leading worship on stage', created_at: '2025-01-01T09:00:01Z' },
  { id: 'gp3', url: '/authentic6.jpg', path: null, alt: 'A brother in prayer', created_at: '2025-01-01T09:00:02Z' },
  { id: 'gp4', url: '/authentic3.jpg', path: null, alt: 'A brother seated during a service', created_at: '2025-01-01T09:00:03Z' },
  { id: 'gp5', url: '/authentic5.jpg', path: null, alt: 'A brother smiling at a fellowship gathering', created_at: '2025-01-01T09:00:04Z' },
  { id: 'gp6', url: '/authenticmen7.jpg', path: null, alt: 'Portrait of a brother in fellowship', created_at: '2025-01-01T09:00:05Z' },
  { id: 'gp7', url: '/authenticmen11.jpeg', path: null, alt: 'Brothers gathered outdoors for fellowship', created_at: '2025-01-01T09:00:06Z' },
  { id: 'gp8', url: '/authenticmen12.jpeg', path: null, alt: 'Brothers in fellowship activities outdoors', created_at: '2025-01-01T09:00:07Z' },
  { id: 'gp9', url: '/authentic1.jpg', path: null, alt: 'Brothers gathered together for fellowship', created_at: '2025-01-01T09:00:08Z' },
  { id: 'gp10', url: '/authentic4.jpg', path: null, alt: 'Brothers in fellowship discussion', created_at: '2025-01-01T09:00:09Z' },
  { id: 'gp11', url: '/authentic9.jpg', path: null, alt: 'Authentic Men gathered together in fellowship', created_at: '2025-01-01T09:00:10Z' },
  { id: 'gp12', url: '/authenticmen8.jpg', path: null, alt: 'A brother in fellowship', created_at: '2025-01-01T09:00:11Z' },
  { id: 'gp13', url: '/authenticmen15.jpg', path: null, alt: 'Brothers in fellowship together', created_at: '2025-01-01T09:00:12Z' },
];

// ── Teachings ────────────────────────────────────────────────────────────────────

let teachings: Teaching[] = [
  { id: 't1', title: 'Walking in Purpose', teaching_date: '2026-07-06', speaker: 'Pastor Tochukwu Nnaji', summary: 'We looked at what it means to walk in purpose as men — that purpose isn\'t a destination you arrive at, but a direction you walk in daily. Three things mark a purposeful man: he knows his assignment, he\'s consistent even when no one is watching, and he finishes what he starts. We closed by challenging every brother to write down one thing God has put in his heart to do this year, and to take one concrete step toward it this week.', recording_url: null, series: 'Men of Purpose', series_order: 1, created_at: '2026-07-06T04:30:00Z' },
  { id: 't2', title: 'The Discipline of Daily Prayer', teaching_date: '2026-07-07', speaker: 'Pastor Tochukwu Nnaji', summary: 'Today\'s teaching centered on why prayer has to be a discipline, not a mood. Many of us pray when we feel like it or when there\'s a crisis — but the men who last are the ones who\'ve built prayer into their day the way they\'ve built in eating or sleeping. We looked at Daniel\'s example of praying three times a day regardless of circumstance, and closed in a short time of prayer together as a brotherhood.', recording_url: null, series: 'Men of Purpose', series_order: 2, created_at: '2026-07-07T04:30:00Z' },
];

// ── Sermons ──────────────────────────────────────────────────────────────────────
// Simulated pipeline: "transcription" completes immediately — enough to click
// through the UI offline.

let sermons: Sermon[] = [];
let nuggets: Nugget[] = [];
let nuggetPhotos: NuggetPhoto[] = [];

function mockSermon(id: string, patch: Partial<Sermon>) {
  const current = sermons.find((s) => s.id === id);
  if (!current) throw new Error('Sermon not found');
  const next = { ...current, ...patch };
  sermons = sermons.map((s) => (s.id === id ? next : s));
  return next;
}

// ── Subscriptions ──────────────────────────────────────────────────────────────

type Listener = () => void;
const listeners = new Set<Listener>();
const notify = () => listeners.forEach((fn) => fn());

let mockSession: Profile | null = null;

// ── Helper ─────────────────────────────────────────────────────────────────────

function contributionMembers(): Member[] {
  return members.filter((m) => m.status !== 'Inactive');
}

// ── Mock implementation ────────────────────────────────────────────────────────

export const mockDataLayer: DataLayer = {

  // ── Public ──────────────────────────────────────────────────────────────────

  async uploadMemberPhoto(file: File) {
    return URL.createObjectURL(file);
  },

  async registerMember(input: RegisterInput) {
    if (input.website) return { ok: true };
    if (!input.fullName?.trim()) return { ok: false, error: 'Full name is required.' };
    if (!input.phone?.trim())    return { ok: false, error: 'Phone number is required.' };

    const newMember: Member = {
      id:             String(Date.now()),
      full_name:      input.fullName.trim(),
      phone:          input.phone.trim(),
      email:          input.email?.trim() || null,
      dob:            input.dob || null,
      marital_status: input.maritalStatus || 'Single',
      anniversary:    input.anniversary || null,
      area:           input.area?.trim() || null,
      occupation:     input.occupation?.trim() || null,
      business_name:      input.businessName?.trim() || null,
      business_services:  input.businessServices?.trim() || null,
      department:     input.department || null,
      genotype:       input.genotype?.trim() || null,
      blood_group:    input.bloodGroup?.trim() || null,
      photo_url:      input.photoUrl || null,
      status:         'New',
      date_joined:    today,
      notes:          null,
      source:         'self',
      trainings:      input.trainings ?? [],
      created_at:     new Date().toISOString(),
    };

    members = [...members, newMember];
    notify();
    return { ok: true };
  },

  // ── Members ──────────────────────────────────────────────────────────────────

  async listMembers() {
    return [...members];
  },

  async getMember(id) {
    return members.find((m) => m.id === id) ?? null;
  },

  async addMember(input) {
    const newMember: Member = {
      id:             String(Date.now()),
      full_name:      input.full_name,
      phone:          input.phone,
      email:          input.email ?? null,
      dob:            input.dob ?? null,
      marital_status: input.marital_status ?? 'Single',
      anniversary:    input.anniversary ?? null,
      area:           input.area ?? null,
      occupation:     input.occupation ?? null,
      business_name:      input.business_name ?? null,
      business_services:  input.business_services ?? null,
      department:     input.department ?? null,
      genotype:       input.genotype ?? null,
      blood_group:    input.blood_group ?? null,
      photo_url:      input.photo_url ?? null,
      status:         input.status ?? 'New',
      date_joined:    input.date_joined ?? today,
      notes:          input.notes ?? null,
      source:         'admin',
      trainings:      input.trainings ?? [],
      created_at:     new Date().toISOString(),
    };
    members = [...members, newMember];
    notify();
    return newMember;
  },

  async updateMember(id, patch) {
    const idx = members.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error('Member not found');
    members = members.map((m) => (m.id === id ? { ...m, ...patch } : m));
    notify();
    return members.find((m) => m.id === id)!;
  },

  async deleteMember(id) {
    members = members.filter((m) => m.id !== id);
    notify();
  },

  subscribeToMembers(onChange) {
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  },

  // ── Auth ─────────────────────────────────────────────────────────────────────

  async signIn(_email, _password) {
    mockSession = admins[0];
    return { ok: true };
  },

  async signOut() {
    mockSession = null;
  },

  async getSession() {
    return mockSession;
  },

  async updatePassword(_password) {
    return { ok: true };
  },

  // ── Admin management ─────────────────────────────────────────────────────────

  async listAdmins() {
    return [...admins];
  },

  async createAdmin(input) {
    const email = input.email.trim().toLowerCase();
    if (!input.firstName.trim()) return { ok: false, error: 'First name is required.' };
    if (!email) return { ok: false, error: 'Email address is required.' };
    if (admins.some((a) => a.email?.toLowerCase() === email)) {
      return { ok: false, error: 'An admin with this email already exists.' };
    }
    const full_name = [input.firstName.trim(), input.lastName?.trim()].filter(Boolean).join(' ');
    const profile: Profile = {
      id: String(Date.now()),
      email: input.email.trim(),
      full_name,
      role: input.role,
      created_at: new Date().toISOString(),
    };
    admins = [...admins, profile];
    return { ok: true };
  },

  async deleteAdmin(id) {
    admins = admins.filter((a) => a.id !== id);
  },

  async setRole(id, role) {
    admins = admins.map((a) => (a.id === id ? { ...a, role } : a));
  },

  // ── Contributions — monthly ───────────────────────────────────────────────────

  async getMonthlyAmount() {
    return monthlyAmount;
  },

  async setMonthlyAmount(amount) {
    monthlyAmount = amount;
  },

  async getMonthlyStatus(month) {
    const eligible = contributionMembers();
    return eligible.map((member) => {
      const contribution = contributions.find(
        (c) => c.member_id === member.id && c.type === 'monthly' && c.month === month
      ) ?? null;
      return { member, paid: contribution !== null, contribution };
    });
  },

  async recordMonthlyPayment(memberId, month, amount, notes) {
    const existing = contributions.find(
      (c) => c.member_id === memberId && c.type === 'monthly' && c.month === month
    );
    if (existing) return existing;

    const contribution: Contribution = {
      id:         String(Date.now()),
      member_id:  memberId,
      type:       'monthly',
      amount,
      month,
      event_id:   null,
      notes:      notes ?? null,
      created_at: new Date().toISOString(),
    };
    contributions = [...contributions, contribution];
    return contribution;
  },

  async deleteContribution(id) {
    contributions = contributions.filter((c) => c.id !== id);
  },

  // ── Contributions — events ────────────────────────────────────────────────────

  async listContributionEvents() {
    return contributionEvents.map((ev) => {
      const evContribs = contributions.filter((c) => c.event_id === ev.id);
      return {
        ...ev,
        total: evContribs.reduce((sum, c) => sum + c.amount, 0),
        contributorCount: evContribs.length,
      };
    }).sort((a, b) => b.date.localeCompare(a.date));
  },

  async createContributionEvent(input) {
    const ev: ContributionEvent = {
      id:          String(Date.now()),
      name:        input.name,
      type:        input.type,
      date:        input.date,
      description: input.description ?? null,
      created_at:  new Date().toISOString(),
    };
    contributionEvents = [...contributionEvents, ev];
    return ev;
  },

  async getEventDetail(eventId) {
    const event = contributionEvents.find((e) => e.id === eventId);
    if (!event) throw new Error('Event not found');

    const enriched = contributions
      .filter((c) => c.event_id === eventId)
      .map((c) => {
        const member = members.find((m) => m.id === c.member_id)!;
        return { ...c, member };
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    return {
      event,
      contributions: enriched,
      total: enriched.reduce((sum, c) => sum + c.amount, 0),
    };
  },

  async recordEventContribution(eventId, memberId, amount, notes) {
    const contribution: Contribution = {
      id:         String(Date.now()),
      member_id:  memberId,
      type:       'event',
      amount,
      month:      null,
      event_id:   eventId,
      notes:      notes ?? null,
      created_at: new Date().toISOString(),
    };
    contributions = [...contributions, contribution];
    return contribution;
  },

  // ── Contributions — per member ────────────────────────────────────────────────

  async getMemberContributions(memberId) {
    const monthly = contributions
      .filter((c) => c.member_id === memberId && c.type === 'monthly')
      .sort((a, b) => (b.month ?? '').localeCompare(a.month ?? ''));

    const events = contributions
      .filter((c) => c.member_id === memberId && c.type === 'event')
      .map((c) => ({ ...c, event: contributionEvents.find((e) => e.id === c.event_id)! }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    return { monthly, events };
  },

  // ── Attendance ─────────────────────────────────────────────────────────────────

  async listAttendanceSessions() {
    const eligible = contributionMembers();
    return attendanceSessions
      .map((s) => {
        const presentCount = attendanceRecords.filter(
          (r) => r.session_id === s.id && r.status === 'present'
        ).length;
        return { ...s, presentCount, totalMembers: eligible.length };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  async createAttendanceSession(input) {
    const session: AttendanceSession = {
      id:         String(Date.now()),
      name:       input.name,
      date:       input.date,
      created_at: new Date().toISOString(),
    };
    attendanceSessions = [...attendanceSessions, session];
    return session;
  },

  async getAttendanceStatus(sessionId) {
    const eligible = contributionMembers();
    return eligible.map((member) => {
      const record = attendanceRecords.find(
        (r) => r.session_id === sessionId && r.member_id === member.id
      ) ?? null;
      return { member, status: record?.status ?? 'absent', record };
    });
  },

  async markAttendance(sessionId, memberId, status) {
    const existing = attendanceRecords.find(
      (r) => r.session_id === sessionId && r.member_id === memberId
    );
    if (existing) {
      const updated = { ...existing, status };
      attendanceRecords = attendanceRecords.map((r) => (r.id === existing.id ? updated : r));
      return updated;
    }
    const record: AttendanceRecord = {
      id:         String(Date.now()),
      session_id: sessionId,
      member_id:  memberId,
      status,
      created_at: new Date().toISOString(),
    };
    attendanceRecords = [...attendanceRecords, record];
    return record;
  },

  // ── Ongoing projects ─────────────────────────────────────────────────────────

  async listProjects() {
    return [...projects].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getProject(id) {
    return projects.find((p) => p.id === id) ?? null;
  },

  async createProject(input) {
    const project: Project = {
      id: String(Date.now()),
      ...input,
      created_at: new Date().toISOString(),
    };
    projects = [...projects, project];
    return project;
  },

  async updateProject(id, patch) {
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    projects = projects.map((p) => (p.id === id ? { ...p, ...patch } : p));
    return projects.find((p) => p.id === id)!;
  },

  async deleteProject(id) {
    projects = projects.filter((p) => p.id !== id);
  },

  // ── Upcoming events ──────────────────────────────────────────────────────────

  async listFellowshipEvents() {
    return [...fellowshipEvents].sort((a, b) => a.created_at.localeCompare(b.created_at));
  },

  async getFellowshipEvent(id) {
    return fellowshipEvents.find((e) => e.id === id) ?? null;
  },

  async createFellowshipEvent(input) {
    const event: FellowshipEvent = {
      id: String(Date.now()),
      ...input,
      created_at: new Date().toISOString(),
    };
    fellowshipEvents = [...fellowshipEvents, event];
    return event;
  },

  async updateFellowshipEvent(id, patch) {
    const idx = fellowshipEvents.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Event not found');
    fellowshipEvents = fellowshipEvents.map((e) => (e.id === id ? { ...e, ...patch } : e));
    return fellowshipEvents.find((e) => e.id === id)!;
  },

  async deleteFellowshipEvent(id) {
    fellowshipEvents = fellowshipEvents.filter((e) => e.id !== id);
  },

  // ── Feedback forms ───────────────────────────────────────────────────────────

  async listFeedbackForms() {
    return [...feedbackForms]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((f) => ({
        ...f,
        responseCount: feedbackResponses.filter((r) => r.form_id === f.id).length,
      }));
  },

  async createFeedbackForm(input) {
    const form: FeedbackForm = {
      id: String(Date.now()),
      title: input.title,
      meeting_date: input.meetingDate || null,
      created_at: new Date().toISOString(),
    };
    feedbackForms = [...feedbackForms, form];
    return form;
  },

  async deleteFeedbackForm(id) {
    feedbackForms = feedbackForms.filter((f) => f.id !== id);
    feedbackResponses = feedbackResponses.filter((r) => r.form_id !== id);
  },

  async getFeedbackForm(id) {
    return feedbackForms.find((f) => f.id === id) ?? null;
  },

  async listFeedbackResponses(formId) {
    return feedbackResponses
      .filter((r) => r.form_id === formId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async submitFeedbackResponse(formId, input) {
    if (!input.message?.trim()) return { ok: false, error: 'Feedback message is required.' };
    const response: FeedbackResponse = {
      id: String(Date.now()),
      form_id: formId,
      name: input.name?.trim() || null,
      rating: input.rating ?? null,
      message: input.message.trim(),
      created_at: new Date().toISOString(),
    };
    feedbackResponses = [...feedbackResponses, response];
    return { ok: true };
  },

  async submitPrayerRequest(input: PrayerRequestInput) {
    if (input.website) return { ok: true };
    if (!input.fullName?.trim()) return { ok: false, error: 'Full name is required.' };
    if (!input.message?.trim()) return { ok: false, error: 'Please share what\'s on your heart.' };
    return { ok: true };
  },

  // ── Photo gallery ─────────────────────────────────────────────────────────────

  async listGalleryPhotos() {
    return [...galleryPhotos].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async uploadGalleryPhoto(file, alt) {
    const url = URL.createObjectURL(file);
    const photo: GalleryPhoto = {
      id: String(Date.now()),
      url,
      path: url,
      alt: alt?.trim() || 'Authentic Men fellowship photo',
      created_at: new Date().toISOString(),
    };
    galleryPhotos = [...galleryPhotos, photo];
    return photo;
  },

  async deleteGalleryPhoto(id) {
    galleryPhotos = galleryPhotos.filter((p) => p.id !== id);
  },

  // ── Shared image upload ───────────────────────────────────────────────────────

  async uploadImage(file) {
    return URL.createObjectURL(file);
  },

  // ── Teachings ──────────────────────────────────────────────────────────────────

  async listTeachings() {
    return [...teachings].sort((a, b) => b.teaching_date.localeCompare(a.teaching_date));
  },

  async getTeaching(id) {
    return teachings.find((t) => t.id === id) ?? null;
  },

  async createTeaching(input) {
    const teaching: Teaching = {
      id: String(Date.now()),
      ...input,
      created_at: new Date().toISOString(),
    };
    teachings = [...teachings, teaching];
    return teaching;
  },

  async updateTeaching(id, patch) {
    const idx = teachings.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Teaching not found');
    teachings = teachings.map((t) => (t.id === id ? { ...t, ...patch } : t));
    return teachings.find((t) => t.id === id)!;
  },

  async deleteTeaching(id) {
    teachings = teachings.filter((t) => t.id !== id);
  },

  // ── Sermons ────────────────────────────────────────────────────────────────────

  async listSermons() {
    return [...sermons].sort((a, b) => b.preached_on.localeCompare(a.preached_on));
  },

  async getSermon(id) {
    return sermons.find((s) => s.id === id) ?? null;
  },

  async uploadSermon(file, input) {
    const sermon: Sermon = {
      id: String(Date.now()),
      ...input,
      audio_path: URL.createObjectURL(file),
      audio_name: file.name,
      audio_size: file.size,
      status: 'uploaded',
      transcript_job_id: null,
      transcript: null,
      duration_seconds: null,
      error: null,
      summary_draft: null,
      suggested_title: null,
      scriptures: [],
      teaching_id: null,
      created_at: new Date().toISOString(),
    };
    sermons = [...sermons, sermon];
    return sermon;
  },

  async updateSermon(id, patch) {
    return mockSermon(id, patch);
  },

  async deleteSermon(id) {
    sermons = sermons.filter((s) => s.id !== id);
  },

  async getSermonAudioUrl(id) {
    return sermons.find((s) => s.id === id)?.audio_path ?? null;
  },

  async startSermonTranscription(id) {
    return mockSermon(id, {
      status: 'transcribed',
      duration_seconds: 2700,
      transcript: 'Praise the Lord! Today I want us to look at the man God is looking for.\n\nTurn with me to Ezekiel 22:30 — "I sought for a man among them, that should make up the hedge, and stand in the gap."\n\nGod is not looking for a crowd. He is looking for one man who will stand.',
    });
  },

  async refreshSermonTranscription(id) {
    return sermons.find((s) => s.id === id)!;
  },

  async publishSermon(id, input) {
    const teaching = await this.createTeaching(input);
    mockSermon(id, { teaching_id: teaching.id, audio_path: null });
    return teaching;
  },

  // ── Nuggets ────────────────────────────────────────────────────────────────────

  async listNuggets() {
    return [...nuggets].reverse();
  },

  async listSermonNuggets(sermonId) {
    return nuggets.filter((n) => n.sermon_id === sermonId);
  },

  async createSermonNuggets(sermonId, items) {
    const sermon = sermons.find((s) => s.id === sermonId);
    const created = items.map((n, i): Nugget => ({
      id: `${Date.now()}-${i}`,
      sermon_id: sermonId,
      ...n,
      speaker: sermon?.speaker ?? null,
      sermon_title: sermon?.title ?? null,
      photo_url: n.photo_url ?? null,
      design: n.design ?? 'dark',
      shared_at: null,
      created_at: new Date().toISOString(),
    }));
    nuggets = [...nuggets, ...created];
    return created;
  },

  async listTeachingNuggets(teachingId) {
    const sermonIds = new Set(sermons.filter((s) => s.teaching_id === teachingId).map((s) => s.id));
    return nuggets
      .filter((n) => n.teaching_id === teachingId || (n.sermon_id && sermonIds.has(n.sermon_id)));
  },

  async createTeachingNuggets(teachingId, items) {
    const teaching = teachings.find((t) => t.id === teachingId);
    const created = items.map((n, i): Nugget => ({
      id: `${Date.now()}-${i}`,
      sermon_id: null,
      teaching_id: teachingId,
      ...n,
      speaker: teaching?.speaker ?? null,
      sermon_title: teaching?.title ?? null,
      photo_url: n.photo_url ?? null,
      design: n.design ?? 'dark',
      shared_at: null,
      created_at: new Date().toISOString(),
    }));
    nuggets = [...nuggets, ...created];
    return created;
  },

  async updateNugget(id, patch) {
    nuggets = nuggets.map((n) => (n.id === id ? { ...n, ...patch } : n));
    return nuggets.find((n) => n.id === id)!;
  },

  async deleteNugget(id) {
    nuggets = nuggets.filter((n) => n.id !== id);
  },

  async birthdayFlyer() {
    throw new Error('Birthday flyers are drawn by the server — they work once Supabase is connected.');
  },

  async markNuggetShared(id) {
    nuggets = nuggets.map((n) => (n.id === id ? { ...n, shared_at: new Date().toISOString() } : n));
  },

  async listNuggetPhotos() {
    return nuggetPhotos;
  },

  async addNuggetPhoto(file, label) {
    const photo: NuggetPhoto = {
      id: String(Date.now()), url: URL.createObjectURL(file), label: label?.trim() || null,
      width: 600, height: 800, created_at: new Date().toISOString(),
    };
    nuggetPhotos = [...nuggetPhotos, photo];
    return photo;
  },

  async getTeachingNuggets(teachingId) {
    const sermonIds = sermons.filter((s) => s.teaching_id === teachingId).map((s) => s.id);
    const mine = nuggets.filter((n) => n.sermon_id && sermonIds.includes(n.sermon_id));
    return {
      nuggets: mine.filter((n) => n.shared_at).map(({ id, quote, scripture }) => ({ id, quote, scripture })),
      upcoming: mine.filter((n) => !n.shared_at).length,
    };
  },

  async deleteNuggetPhoto(id) {
    nuggetPhotos = nuggetPhotos.filter((p) => p.id !== id);
  },
};

export { thisMonth };
