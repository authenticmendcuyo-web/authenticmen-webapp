// Components import only from here — never from Supabase or fetch directly.
export type {
  DataLayer, Member, Profile, RegisterInput, Role, CreateAdminInput, Training,
  Contribution, ContributionEvent, ContributionEventType,
  MemberMonthlyStatus, EventWithTotal, EventDetail, MemberContributions,
  AttendanceStatus, AttendanceSession, AttendanceRecord, MemberAttendanceStatus, SessionWithStats,
  ProjectStatus, Project, ProjectInput, FellowshipEvent, FellowshipEventInput,
  FeedbackForm, FeedbackFormWithCount, FeedbackResponse,
  GalleryPhoto,
  Teaching, TeachingInput,
  Sermon, SermonInput, SermonStatus,
  Nugget, NuggetInput, NuggetPhoto, PublicNugget, NuggetDesign, BuiltInPhoto,
  BirthdayFlyerInput,
  PrayerRequestType, PrayerRequestInput,
} from './types';

export { BUILT_IN_PHOTOS } from './types';
export { dataLayer } from './active';

export { useSession, SessionProvider } from './useSession';
export type { SessionProfile } from './useSession';
