import { supabaseAdmin } from '@/lib/supabase/admin';
import { renderNuggetCard, type CardData } from '@/lib/nuggets/card';
import { BUILT_IN_PHOTOS, type BuiltInPhoto, type Nugget, type NuggetPhoto } from '@/lib/data/types';

// Only images from our own public Supabase storage may be drawn on a card.
const STORAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;

// A nugget's photo_url → what the card draws. Falls back to no photo if a
// library photo was deleted or can't be loaded.
async function resolvePhoto(photoUrl: string | null | undefined): Promise<CardData['photo']> {
  if (photoUrl == null) return 'default';
  const builtIn = (Object.keys(BUILT_IN_PHOTOS) as BuiltInPhoto[]).find((k) => BUILT_IN_PHOTOS[k] === photoUrl);
  if (builtIn) return builtIn;
  if (photoUrl === 'none' || !photoUrl.startsWith(STORAGE_PREFIX)) return null;

  const { data } = await supabaseAdmin.from('nugget_photos').select('width, height').eq('url', photoUrl).maybeSingle();
  const photo = data as Pick<NuggetPhoto, 'width' | 'height'> | null;
  if (!photo) return null;

  try {
    const res = await fetch(photoUrl);
    if (!res.ok) return null;
    const mime = res.headers.get('content-type') || 'image/png';
    const src = `data:${mime};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
    return { src, width: photo.width, height: photo.height };
  } catch {
    return null;
  }
}

// GET /api/nuggets/:id/card — the nugget's image card as a PNG. Public on
// purpose (the card is made to be shared), but it only renders nuggets an
// admin has saved; ids are unguessable UUIDs.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const search = new URL(request.url).searchParams;

  // Dev-only sample for tweaking the design without data:
  // /api/nuggets/sample/card?quote=…&speaker=…&scripture=…&title=…&photo=none|grey|smile
  if (id === 'sample' && process.env.NODE_ENV === 'development') {
    return renderNuggetCard({
      quote: search.get('quote') ?? 'God is not looking for a crowd. He is looking for one man who will stand in the gap.',
      scripture: search.get('scripture') ?? 'Ezekiel 22:30',
      speaker: search.get('speaker') ?? 'Pastor Emeka',
      sermonTitle: search.get('title') ?? 'The Man God Is Looking For',
      photo: search.get('photo') === 'none' ? null : (Object.keys(BUILT_IN_PHOTOS) as BuiltInPhoto[]).find((k) => k === search.get('photo')) ?? 'default',
    });
  }

  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Not found', { status: 404 });
  const { data } = await supabaseAdmin.from('nuggets').select('*').eq('id', id).single();
  const nugget = data as Nugget | null;
  if (!nugget) return new Response('Not found', { status: 404 });

  // The admin UI adds ?v=<hash of the card's content>, so a versioned URL
  // never changes and can be cached forever. The bare URL (used on the public
  // teaching page) is cached for an hour, so an edit shows up within the hour.
  return renderNuggetCard(
    {
      quote: nugget.quote,
      scripture: nugget.scripture,
      speaker: nugget.speaker,
      sermonTitle: nugget.sermon_title,
      photo: await resolvePhoto(nugget.photo_url),
    },
    search.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
  );
}
