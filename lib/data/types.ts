export type Role = 'super_admin' | 'coordinator' | 'viewer';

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
  status: 'New' | 'Active' | 'Visitor' | 'Inactive';
  date_joined: string;
  notes: string | null;
  source: 'self' | 'admin';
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

export interface DataLayer {
  // Public (no auth)
  registerMember(input: RegisterInput): Promise<{ ok: boolean; error?: string }>;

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
}
