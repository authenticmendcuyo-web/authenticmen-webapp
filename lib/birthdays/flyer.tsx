/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- Satori renders plain <img>, not next/image */
import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// The birthday flyer — a 1080×1350 (4:5) PNG for the WhatsApp group, same size
// as the nugget cards. Rendered with next/og (Satori): flexbox only, inline
// styles, and every element with more than one child needs display:flex.
//
// An editorial poster on textured paper: the member's photo in grayscale,
// faded into the page, with a giant vertical "BIRTHDAY" beside it, the date
// running down the right edge and the name set big at the bottom right.
// Navy type; gold only as small accents (dot grids, rules, light leaks).

export const FLYER_WIDTH = 1080;
export const FLYER_HEIGHT = 1350;

const NAVY = '#0a0f2e';
const GOLD = '#c9922e';
const PAPER = '#f1efea';
const PAPER_0 = 'rgba(241,239,234,0)';
const INK_SOFT = 'rgba(10,15,46,0.62)';

export type FlyerPhoto = { src: string };

export type FlyerData = {
  name: string;          // e.g. "BRO. EMEKA OBI"
  tagline: string;       // a short line, bottom left
  date: string;          // 'YYYY-MM-DD' — the birthday being celebrated
  photo: FlyerPhoto | null;
};

// Fonts and paper are shared with the nugget cards.
const ASSETS = join(process.cwd(), 'lib/nuggets/assets');
const asset = (name: string) => readFile(join(ASSETS, name));

type Font = { name: string; data: Buffer; weight: 400 | 500 | 600 | 700 | 800; style: 'normal' | 'italic' };
let loaded: Promise<{ fonts: Font[]; logo: string; paper: string }> | null = null;

function loadAssets() {
  loaded ??= (async () => ({
    fonts: [
      { name: 'DM Sans', data: await asset('dm-sans-500.ttf'), weight: 500, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-700.ttf'), weight: 700, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-800.ttf'), weight: 800, style: 'normal' },
      { name: 'Anton', data: await asset('anton-400.ttf'), weight: 400, style: 'normal' },
      { name: 'Barlow Condensed', data: await asset('barlow-condensed-800i.ttf'), weight: 800, style: 'italic' },
      { name: 'Barlow Condensed', data: await asset('barlow-condensed-600.ttf'), weight: 600, style: 'normal' },
    ],
    logo: `data:image/png;base64,${(await asset('dclogo-white.png')).toString('base64')}`,
    paper: `data:image/jpeg;base64,${(await asset('paper.jpg')).toString('base64')}`,
  }))();
  return loaded;
}

// ── Decorations ─────────────────────────────────────────────────────────────────

// A small printed dot grid, like halftone registration marks.
function DotGrid({ x, y, cols, rows, color, gap = 22, size = 6 }: { x: number; y: number; cols: number; rows: number; color: string; gap?: number; size?: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * gap, display: 'flex', flexWrap: 'wrap' }}>
      {Array.from({ length: cols * rows }, (_, i) => (
        <div key={i} style={{ width: gap, height: gap, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: size, height: size, borderRadius: '50%', background: color }} />
        </div>
      ))}
    </div>
  );
}

// Text turned on its side. Satori rotates about the box centre, so the box is
// laid out horizontally (len × thick) and shifted to land at x/y.
function Sideways({ x, y, len, thick, deg, children }: { x: number; y: number; len: number; thick: number; deg: 90 | -90; children: React.ReactNode }) {
  return (
    <div style={{ position: 'absolute', left: x + thick / 2 - len / 2, top: y + len / 2 - thick / 2, width: len, height: thick, display: 'flex', flexDirection: 'column', justifyContent: 'center', transform: `rotate(${deg}deg)` }}>
      {children}
    </div>
  );
}

// ── Text helpers ────────────────────────────────────────────────────────────────

const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

function ordinal(n: number) {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  return `${n}${teen ? 'TH' : ({ 1: 'ST', 2: 'ND', 3: 'RD' } as Record<number, string>)[n % 10] ?? 'TH'}`;
}

const TITLE = /^(bro|brother|mr|dr|pst|pastor|deacon|elder|engr|barr|prof|rev|chief|hon)\.?\s+/i;

// "BRO. EMEKA JOHN OBI" → { title: 'BRO.', first: 'EMEKA JOHN', last: 'OBI' }
function splitName(raw: string) {
  const name = raw.trim().toUpperCase();
  const t = name.match(TITLE);
  const rest = t ? name.slice(t[0].length).trim() : name;
  const parts = rest.split(/\s+/);
  const last = parts.length > 1 ? parts.pop()! : '';
  return { title: t ? t[0].trim() : '', first: parts.join(' '), last };
}

// The big italic name has ~640px; Barlow Condensed is about 0.42em per letter.
function firstSize(first: string) {
  return Math.max(64, Math.min(150, Math.floor(640 / (first.length * 0.46))));
}

function initials(name: string) {
  return name.replace(TITLE, '').split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
}

// ── Render ──────────────────────────────────────────────────────────────────────

// The photo panel, faded into the paper on every side but the right.
const PHOTO_LEFT = 300;
const PHOTO_TOP = 0;
const PHOTO_W = FLYER_WIDTH - PHOTO_LEFT;
const PHOTO_H = 1080;

export async function renderBirthdayFlyer(flyer: FlyerData) {
  const { fonts, logo, paper } = await loadAssets();
  const [, month, day] = flyer.date.split('-');
  const { title, first, last } = splitName(flyer.name);
  const dateLine = `${ordinal(Number(day))} ${MONTHS[Number(month) - 1]}`;

  const image = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'DM Sans', background: PAPER }}>
        <img src={paper} width={FLYER_WIDTH} height={FLYER_HEIGHT} style={{ position: 'absolute', left: 0, top: 0 }} />

        {/* Portrait */}
        {flyer.photo ? (
          <img
            src={flyer.photo.src}
            width={PHOTO_W}
            height={PHOTO_H}
            style={{ position: 'absolute', left: PHOTO_LEFT, top: PHOTO_TOP, width: PHOTO_W, height: PHOTO_H, objectFit: 'cover', objectPosition: 'center 22%', filter: 'grayscale(1)' }}
          />
        ) : (
          <div style={{ position: 'absolute', left: PHOTO_LEFT, top: 180, width: PHOTO_W - 140, display: 'flex', justifyContent: 'center', fontFamily: 'Anton', fontSize: 520, lineHeight: 1, color: 'rgba(10,15,46,0.07)' }}>
            {initials(flyer.name)}
          </div>
        )}
        {/* Fades: left, bottom, top — so the photo melts into the page */}
        <div style={{ position: 'absolute', left: PHOTO_LEFT - 1, top: 0, width: 360, height: PHOTO_H, display: 'flex', background: `linear-gradient(90deg, ${PAPER} 0%, rgba(241,239,234,0.85) 30%, ${PAPER_0} 100%)` }} />
        <div style={{ position: 'absolute', left: PHOTO_LEFT, top: PHOTO_H - 460, width: PHOTO_W, height: 461, display: 'flex', background: `linear-gradient(180deg, ${PAPER_0} 0%, rgba(241,239,234,0.8) 50%, ${PAPER} 82%)` }} />
        <div style={{ position: 'absolute', left: FLYER_WIDTH - 200, top: 0, width: 200, height: PHOTO_H, display: 'flex', background: `linear-gradient(270deg, rgba(241,239,234,0.95) 0%, rgba(241,239,234,0.6) 45%, ${PAPER_0} 100%)` }} />
        <div style={{ position: 'absolute', left: PHOTO_LEFT, top: 0, width: PHOTO_W, height: 140, display: 'flex', background: `linear-gradient(180deg, rgba(241,239,234,0.9) 0%, ${PAPER_0} 100%)` }} />

        {/* Warm light leaks */}
        <div style={{ position: 'absolute', left: -260, top: 900, width: 760, height: 760, display: 'flex', background: 'radial-gradient(circle, rgba(214,140,48,0.30) 0%, rgba(214,140,48,0) 65%)' }} />
        <div style={{ position: 'absolute', left: 720, top: -260, width: 620, height: 620, display: 'flex', background: 'radial-gradient(circle, rgba(214,140,48,0.20) 0%, rgba(214,140,48,0) 65%)' }} />

        <DotGrid x={300} y={170} cols={5} rows={4} color="rgba(10,15,46,0.55)" />
        <DotGrid x={330} y={860} cols={6} rows={3} color={GOLD} />

        {/* HAPPY BIRTH DAY — reads upward, the way a spine label does */}
        <Sideways x={50} y={150} len={640} thick={470} deg={-90}>
          <div style={{ display: 'flex', alignSelf: 'flex-end', fontSize: 34, fontWeight: 800, color: GOLD, letterSpacing: 22, marginBottom: 6 }}>HAPPY</div>
          <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 226, lineHeight: 0.95, color: NAVY, letterSpacing: 2 }}>BIRTH</div>
          <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 226, lineHeight: 0.95, color: NAVY, letterSpacing: 2 }}>DAY</div>
        </Sideways>

        {/* The date down the right edge */}
        <Sideways x={1002} y={120} len={560} thick={40} deg={90}>
          <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, color: NAVY, letterSpacing: 14 }}>{dateLine}</div>
        </Sideways>

        {/* Tagline — bottom left */}
        {flyer.tagline && (
          <div style={{ position: 'absolute', left: 64, bottom: 190, width: 310, display: 'flex', flexDirection: 'column' }}>
            <div style={{ width: 46, height: 4, background: GOLD, marginBottom: 18 }} />
            <div style={{ fontSize: 27, fontWeight: 500, color: NAVY, lineHeight: 1.32 }}>{flyer.tagline}</div>
          </div>
        )}

        {/* Name — bottom right */}
        <div style={{ position: 'absolute', right: 64, bottom: 178, width: 640, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          {title && <div style={{ display: 'flex', fontSize: 24, fontWeight: 800, color: INK_SOFT, letterSpacing: 10, marginBottom: 4 }}>{title}</div>}
          <div style={{ display: 'flex', fontFamily: 'Barlow Condensed', fontStyle: 'italic', fontWeight: 800, fontSize: firstSize(first || last), lineHeight: 0.92, color: NAVY, letterSpacing: -1, textAlign: 'right' }}>
            {first || last}
          </div>
          {first && last && (
            <div style={{ display: 'flex', fontFamily: 'Barlow Condensed', fontWeight: 600, fontSize: 44, color: GOLD, letterSpacing: 18, marginTop: 6, marginRight: -18 }}>{last}</div>
          )}
        </div>

        {/* Signature */}
        <div style={{ position: 'absolute', left: 64, right: 64, bottom: 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={logo} width={36} height={36} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 14 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: NAVY, letterSpacing: 0.5 }}>Authentic Men</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: INK_SOFT, letterSpacing: 5, marginTop: 1 }}>DOMINION CITY · AKWA IBOM</div>
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 15, fontWeight: 700, color: INK_SOFT, letterSpacing: 6 }}>WE CELEBRATE YOU</div>
        </div>
      </div>
    ),
    { width: FLYER_WIDTH, height: FLYER_HEIGHT, fonts }
  );

  // Render fully before responding so a render error becomes a clear 500.
  try {
    const png = await image.arrayBuffer();
    return new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': 'no-store' } });
  } catch (err) {
    console.error('Birthday flyer render failed:', err);
    return new Response('Could not render this flyer.', { status: 500 });
  }
}
