# CLAUDE.md — Authentic Men Membership System

> Context and build guide for Claude Code. Read this fully before writing code.
> **Build the frontend first (Phase 1), then integrate Supabase (Phase 2).** See §2.
> When in doubt, follow the **Non-negotiables** (§14) — those are security rules, not preferences.

---

## 1. What we're building

**Authentic Men** is the men's fellowship of **Dominion City** church. They currently have
**no official record of members** — everything is manual. We're building a small, hosted web app
that gives them an official digital register, launching for **Men's Sunday** (an upcoming event).
The headline goal of v1: **men register themselves**, and those records land in an admin dashboard
automatically, so leaders never type members in by hand.

Three surfaces:

1. **Landing page** (`/`) — public. The fellowship's front door + a call to register. Shared online.
2. **Public registration** (`/register`) — public. A short form a man fills on his phone (via a QR
   code at the event). Submitting adds him to the register.
3. **Admin dashboard** (`/admin`) — login required, **role-based**. Leaders manage the register. The
   men who register are *not* users of this app and never sign in.

Keep v1 lean. Resist scope creep (§8).

---

## 2. Build order — two phases (important)

**Phase 1 — build the entire frontend against a mock data layer. No Supabase, no env vars, no
network.** All three surfaces should be fully interactive: forms work, the dashboard lists/searches/
filters, stats compute, role-based UI gating works, the registration "success" flow works. Data lives
in memory (seeded with sample members) and resets on refresh — that's expected in Phase 1.

**Phase 2 — integrate Supabase by re-implementing the same data layer.** Swap the mock for a Supabase-
backed implementation. If Phase 1 is built correctly, this touches the data layer only — not the
components.

### The data layer is the seam between the phases
Create one typed module that is **the only thing components import for data**. Components must never
import Supabase (or fetch) directly.

```ts
// lib/data/types.ts
export type Role = 'super_admin' | 'coordinator' | 'viewer';
export type Member = {
  id: string; full_name: string; phone: string; email: string | null;
  dob: string | null; marital_status: string; anniversary: string | null;
  area: string | null; occupation: string | null;
  business_name: string | null; business_services: string | null;
  department: string | null; status: 'New' | 'Active' | 'Visitor' | 'Inactive';
  date_joined: string; notes: string | null; source: 'self' | 'admin'; created_at: string;
};
export type Profile = { id: string; email: string | null; full_name: string | null; role: Role };
export type RegisterInput = {
  fullName: string; phone: string; email?: string; dob?: string; maritalStatus?: string;
  anniversary?: string; area?: string; occupation?: string; businessName?: string;
  businessServices?: string; department?: string; website?: string; // honeypot
};
// `dob` is month+day only (no year) — stored as 'YYYY-MM-DD' with a fixed
// sentinel year; see lib/dob.ts. Display/comparison code reads month/day only.

// lib/data/index.ts — components import ONLY from here
export interface DataLayer {
  // public (no auth)
  registerMember(input: RegisterInput): Promise<{ ok: boolean; error?: string }>;
  // admin (auth required)
  listMembers(): Promise<Member[]>;
  addMember(input: Partial<Member> & { full_name: string; phone: string }): Promise<Member>;
  updateMember(id: string, patch: Partial<Member>): Promise<Member>;
  deleteMember(id: string): Promise<void>;
  subscribeToMembers(onChange: () => void): () => void; // returns an unsubscribe fn
  // auth
  signIn(email: string, password: string): Promise<{ ok: boolean; error?: string }>;
  signOut(): Promise<void>;
  getSession(): Promise<{ role: Role } | null>;
  // admin management
  listAdmins(): Promise<Profile[]>;
  setRole(id: string, role: Role): Promise<void>;
}
```

**Phase 1 mock implementation** (`lib/data/mock.ts`):
- Seed ~10 sample members spread across statuses so stats/search/filter are demonstrable.
- `registerMember` pushes to the in-memory array with **`status:'New'`, `source:'self'`** (correct
  behavior now, persisted later) and honors the honeypot (silently no-op if `website` is set).
- `signIn` accepts anything; default the session to `super_admin`. Add a small **dev role switcher**
  so viewer/coordinator/super_admin gating can be previewed.
- `subscribeToMembers` can be a simple event emitter so a new mock registration updates the dashboard.

**Phase 2 Supabase implementation** (`lib/data/supabase.ts`) maps the same methods to Supabase:
`registerMember` → a Server Action using the service-role key; `listMembers/add/update/delete` →
authenticated client queries (RLS enforces role); `subscribeToMembers` → a realtime channel;
`signIn/signOut/getSession` → Supabase Auth + a `profiles` lookup; `setRole` → update `profiles`.
Switching phases is a one-line change to which implementation `lib/data/index.ts` exports.

---

## 3. Tech stack

- **Next.js (App Router) + TypeScript** (strict)
- **Tailwind CSS**
- **Supabase** (Phase 2) — Postgres, Auth (admins only), Realtime. No separate custom backend.
- **Vercel** for hosting
- `@supabase/supabase-js` (added in Phase 2)

---

## 4. Architecture & security model (applies at Phase 2 integration)

A **public form must not mean public data.**

- **Registrants are not auth users.** A registered man is just a row in `members`. Only admins have
  Supabase Auth accounts.
- **The public anon key has no access to `members`** — no RLS policies and no table grants for `anon`.
- **Public sign-ups are written server-side** via a Next.js Server Action using the **service-role
  key** (bypasses RLS), which lives only on the server and never reaches the browser.
- **Admin reads/writes go through Supabase Auth + RLS**, which enforces the role.
- **Realtime** on `members` powers live dashboard updates.
- **Permissions are enforced by RLS in the database, not the UI.**

```
[ Man's phone ] --POST--> [ Server Action (service role) ] --> [ members ]
   /register               forces status='New'                      |
                                                                     | Realtime
[ Admin browser ] <--auth + RLS--> [ members / profiles ] <--------+
```

---

## 5. Data model

Two tables. **`supabase/schema.sql` is the source of truth** (full SQL in the Appendix). The `Member`
and `Profile` TypeScript types in §2 mirror it — use those throughout the frontend from Phase 1.

- `members`: the register; `status` defaults to `New` for self-registrations; `source` is `self|admin`.
- `profiles`: one row per admin auth user with `role` (`super_admin|coordinator|viewer`); auto-created
  as `viewer` on signup, promoted by a super_admin.

---

## 6. Roles & permissions

| Action                            | Public (anon) | viewer | coordinator | super_admin |
|-----------------------------------|:------------:|:------:|:-----------:|:-----------:|
| Self-register (via server action) | ✅ (server)  |   —    |      —      |      —      |
| Read the register                 |      ❌      |   ✅   |     ✅      |     ✅      |
| Export CSV                        |      ❌      |   ✅   |     ✅      |     ✅      |
| Add / edit member, change status  |      ❌      |   ❌   |     ✅      |     ✅      |
| Delete member                     |      ❌      |   ❌   |     ❌      |     ✅      |
| See the admin team list           |      ❌      |   ✅   |     ✅      |     ✅      |
| Assign / change roles             |      ❌      |   ❌   |     ❌      |     ✅      |

In Phase 1, gate the UI by the mock session role. In Phase 2, RLS enforces it for real via `my_role()`.

---

## 7. Surface specs

### 7.1 Landing page `/` (public)
- The front door; single page, **mobile-first**. Hero with the Authentic Men wordmark, a "Dominion
  City" eyebrow, an invitational tagline, and a primary **"Join Authentic Men"** button → `/register`.
  Then a short who-we-are/vision blurb, a line on when/how the men meet, the brotherhood angle (men
  supporting men), and a closing register CTA.
- The hero is the thesis — lead with identity + invitation, not a generic stat block.
- **Real copy needed:** vision, meeting times, and photos are placeholders — mark them
  `TODO: supplied by team`; do not invent facts about the fellowship.
- Entry-point strategy: event QR can point straight to `/register`; the `/` URL is for sharing online.

### 7.2 Public registration `/register` (public)
- Client component, **mobile-first**, short. Fields: **full name (req)**, **phone/WhatsApp (req)**,
  email, area/zone, date of birth (month + day only, no year), marital status (+ anniversary only if
  `Married`), occupation, department in church, company/organization/business name, and the
  services/products offered (feeds a future "recommend a service" directory — out of scope for v1).
- Calls `registerMember(input)` on the data layer, which **forces `status:'New'`, `source:'self'`**
  and honors a **honeypot** field. On success show a warm confirmation with "register another brother".

### 7.3 Admin dashboard `/admin` (auth + role)
- Email/password login (mock in Phase 1). No session → login; session → dashboard. Gate UI by role.
- Features: **stats** (total, active, new this month, registered today); **directory** (search by name/
  phone/occupation/skills/area, filter by status); **realtime** live updates; **add/edit member**
  (coordinator+; admin-added → `source:'admin'`); **quick status change** per row (coordinator+);
  **delete** (super only); **export CSV** (all roles); **manage admins** (super only — list profiles,
  change role via dropdown).

---

## 8. Scope — build this, not more

**In scope (v1):** the three surfaces, role-based access, realtime, CSV export.

**OUT of scope (v1)** — don't build, but keep the data model friendly: attendance/check-in · member-
care "at-risk" engine · skills directory view · zone grouping & scoped permissions · bulk WhatsApp
export · discipleship milestones · "State of the Brotherhood" report · landing-page CMS/blog/events.

If a change adds one of these, stop and flag it.

---

## 9. Design & brand

Dignified, grounded, masculine — without cliché. Avoid generic SaaS-purple defaults.
- **Palette:** warm stone neutrals (`stone-50` surfaces, `stone-900` header), **brass/gold accent**
  (`amber-500/600`) used sparingly. Status: `emerald`=Active, `sky`=New, `amber`=Visitor, `stone`=Inactive.
- **Type:** serif display (`font-serif`) for the wordmark and headings; sans for body/data.
- **Voice:** plain, warm, sentence case. Buttons name the action ("Join Authentic Men", "Add to
  register"). Empty states invite action; errors say what went wrong and how to fix it.
- Quality floor: responsive to mobile, visible keyboard focus, reduced-motion respected.

---

## 10. Project structure

```
app/
  page.tsx              # landing page
  register/page.tsx     # public registration (client)
  admin/page.tsx        # role-gated dashboard
lib/
  data/
    types.ts            # Member, Profile, Role, RegisterInput
    index.ts            # DataLayer interface + the active export (mock now, supabase later)
    mock.ts             # Phase 1 in-memory implementation (+ seed data)
    supabase.ts         # Phase 2 implementation (added later)
  supabase/             # Phase 2 only
    client.ts           # browser client (anon)
    admin.ts            # "server-only" service-role client
supabase/
  schema.sql            # Phase 2: run in Supabase SQL editor
.env.local              # Phase 2 only
```

---

## 11. Environment variables (Phase 2 only — Phase 1 needs none)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # SERVER ONLY — never NEXT_PUBLIC, never imported client-side
REGISTRATION_ACCESS_CODE=    # SERVER ONLY — code for /register; checked in lib/data/actions.ts. Unset = registration closed
```

---

## 12. Setup & commands

**Phase 1:** `npm install` → `npm run dev`. No Supabase project, no env. Build and demo against mock data.

**Phase 2:**
1. Create a Supabase project; put URL + anon + service-role keys in `.env.local`.
2. Run `supabase/schema.sql` in the SQL editor.
3. Create the first admin (Authentication → add user; mark email confirmed for dev).
4. `update public.profiles set role='super_admin' where email='you@example.com';`
5. Implement `lib/data/supabase.ts` and point `lib/data/index.ts` at it.
6. Deploy to Vercel; set the same env vars there. QR code → deployed `/register`; share `/` online.

---

## 13. Conventions

- TypeScript strict; use the §2 `Member`/`Profile` types everywhere.
- **Components import only `lib/data`** — never Supabase or raw fetch.
- In Phase 2, secret/service-role usage stays server-side; `import "server-only"` atop `lib/supabase/admin.ts`.
- Validate inputs in the data layer (and, in Phase 2, server-side in the Server Action).
- Keep components small; reuse the brand tokens (§9). Clarity over cleverness — volunteers maintain this.

---

## 14. Non-negotiables (security — enforced at Phase 2, designed-for from Phase 1)

1. `SUPABASE_SERVICE_ROLE_KEY` is server-only — never `NEXT_PUBLIC`, never in a client bundle.
2. The `anon` role gets **no** RLS policies and **no** grants on `members`.
3. Public registration writes **only** through the data layer's `registerMember`, which **forces**
   `status:'New'`/`source:'self'` and never trusts client-supplied status or role. (True in the mock
   too, so behavior is identical before and after integration.)
4. Honeypot + basic validation on the public form.
5. Member PII (phone, address, email) is never exposed to unauthenticated users or any public response.
6. Permissions are enforced by RLS in the database; UI gating is convenience only.

---

## 15. Operational notes (Supabase free-tier realities — Phase 2)

Confirm current numbers at supabase.com/pricing before relying on specifics.
- **Inactivity pause:** free projects pause after ~1 week with no requests. Set a free **keep-alive**
  (GitHub Actions cron or UptimeRobot) so it never sleeps around the event. Most important safeguard.
- **No automatic backups on free:** schedule your own export (cron `pg_dump` / Supabase CLI dump).
- **Data API grants:** new projects must explicitly grant table access; the schema includes them — don't remove.
- **File storage:** watch the 1 GB free budget if photos are ever added.

---

## 16. Definition of done

**Phase 1 (frontend on mock data):**
- `/` renders on mobile + desktop with a working "Join Authentic Men" CTA → `/register`.
- `/register` submits, forces `status:'New'`/`source:'self'`, drops honeypot fills, shows success.
- `/admin` shows login, then a dashboard with stats, search, status filter, add/edit, status change,
  delete, CSV export, and manage-admins — all against mock data, with role gating working via the dev
  role switcher. A new mock registration appears on the dashboard without refresh.
- No component imports Supabase. Data resets on refresh (expected).

**Phase 2 (Supabase integrated):**
- Same UI, now persistent. Real auth; RLS enforces roles; realtime works; the public Server Action
  inserts via the service role. Hitting `/admin` or the data without auth reveals **no** member data.

---

## Appendix — `supabase/schema.sql`

```sql
create extension if not exists "pgcrypto";

-- members: the register. Registrants are NOT auth users.
create table if not exists public.members (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  phone           text not null,
  email           text,
  dob             date,
  marital_status  text not null default 'Single',
  anniversary     date,
  area            text,
  occupation      text,
  business_name      text,
  business_services  text,
  department      text,
  status          text not null default 'New',   -- New | Active | Visitor | Inactive
  date_joined     date not null default current_date,
  notes           text,
  source          text not null default 'self',  -- 'self' | 'admin'
  created_at      timestamptz not null default now()
);
create index if not exists members_status_idx on public.members (status);
create index if not exists members_name_idx   on public.members (full_name);

-- profiles: one row per ADMIN auth user, carrying their role.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'viewer'
              check (role in ('super_admin','coordinator','viewer')),
  created_at  timestamptz not null default now()
);

-- Auto-create a 'viewer' profile on signup; a super_admin promotes later.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Caller's role; security definer so it can read profiles under RLS.
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

alter table public.members  enable row level security;
alter table public.profiles enable row level security;

create policy "members_select" on public.members
  for select to authenticated using (true);
create policy "members_insert" on public.members
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "members_update" on public.members
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "members_delete" on public.members
  for delete to authenticated
  using (public.my_role() = 'super_admin');

create policy "profiles_select" on public.profiles
  for select to authenticated using (true);
create policy "profiles_update" on public.profiles
  for update to authenticated
  using (public.my_role() = 'super_admin')
  with check (public.my_role() = 'super_admin');

-- Data API grants (required for projects created after 2026-05-30; harmless otherwise).
-- RLS still applies ON TOP of these.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.members to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.my_role() to authenticated;
-- No grants to anon: the public has no Data API access. Public sign-ups are written
-- server-side with the service-role key, which bypasses grants and RLS.

alter publication supabase_realtime add table public.members;

-- BOOTSTRAP after first signup:
--   update public.profiles set role = 'super_admin' where email = 'you@example.com';
```