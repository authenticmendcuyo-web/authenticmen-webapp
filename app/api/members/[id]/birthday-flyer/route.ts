import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { renderBirthdayFlyer, type FlyerData } from '@/lib/birthdays/flyer';
import type { Member } from '@/lib/data/types';

// Only photos from our own public Supabase storage may be drawn on a flyer.
const STORAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
// Satori can't decode WebP/HEIC — those fall back to the initials.
const DRAWABLE = /^image\/(png|jpe?g)$/i;

async function resolvePhoto(url: string | null): Promise<FlyerData['photo']> {
  if (!url?.startsWith(STORAGE_PREFIX)) return null;
  try {
    const res = await fetch(url);
    const mime = res.headers.get('content-type') ?? '';
    if (!res.ok || !DRAWABLE.test(mime)) return null;
    return { src: `data:${mime};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}` };
  } catch {
    return null;
  }
}

// Any signed-in admin may make a flyer — they can all read the register.
async function requireAdmin(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return false;
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return false;
  const { data: profile } = await supabaseAdmin.from('profiles').select('role').eq('id', user.id).single();
  return !!profile?.role;
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

// Dev-only sample for tweaking the design without data:
// /api/members/sample/birthday-flyer?name=…&tagline=…&photo=/authentic1.jpg (a file in public/)
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== 'sample' || process.env.NODE_ENV !== 'development') return new Response('Not found', { status: 404 });
  const search = new URL(request.url).searchParams;
  return renderBirthdayFlyer({
    name: search.get('name') ?? 'Bro. Emeka Obi',
    tagline: search.get('tagline') ?? 'Engineer, husband & father. We love and celebrate you, sir.',
    date: search.get('date') ?? new Date().toISOString().slice(0, 10),
    photo: await samplePhoto(search.get('photo')),
  });
}

async function samplePhoto(path: string | null): Promise<FlyerData['photo']> {
  if (!path || !/^\/[\w.-]+\.(png|jpe?g)$/i.test(path)) return null;
  const bytes = await readFile(join(process.cwd(), 'public', path)).catch(() => null);
  if (!bytes) return null;
  return { src: `data:image/${path.endsWith('png') ? 'png' : 'jpeg'};base64,${bytes.toString('base64')}` };
}

// POST /api/members/:id/birthday-flyer — { name, tagline, date } → PNG.
// The photo always comes from the member's own record, never the request.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await requireAdmin(request))) return new Response('Not authorized.', { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Not found', { status: 404 });

  const { data } = await supabaseAdmin.from('members').select('full_name, photo_url').eq('id', id).single();
  const member = data as Pick<Member, 'full_name' | 'photo_url'> | null;
  if (!member) return new Response('Not found', { status: 404 });

  const body = await request.json().catch(() => ({}));
  const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : new Date().toISOString().slice(0, 10);

  return renderBirthdayFlyer({
    name: clean(body.name, 32) || member.full_name,
    tagline: clean(body.tagline, 140),
    date,
    photo: await resolvePhoto(member.photo_url),
  });
}
