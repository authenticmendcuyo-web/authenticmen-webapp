/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- Satori renders plain <img>, not next/image */
import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// The birthday flyer — a 1080×1350 (4:5) PNG for the WhatsApp group, same size
// as the nugget cards. Rendered with next/og (Satori): flexbox only, inline
// styles, and every element with more than one child needs display:flex.
// Layout follows the classic light "photo in a ring, balloons around it"
// flyer on plain white. Text is navy (or white on navy); gold is only on the
// balloons and confetti.

export const FLYER_WIDTH = 1080;
export const FLYER_HEIGHT = 1350;

const NAVY = '#0a0f2e';
const GOLD = '#e3a83a';

export type FlyerPhoto = { src: string };

export type FlyerData = {
  name: string;          // e.g. "BRO. EMEKA OBI"
  tagline: string;       // the small caps line top-left
  date: string;          // 'YYYY-MM-DD' — the birthday being celebrated
  photo: FlyerPhoto | null;
};

// Fonts are shared with the nugget cards.
const ASSETS = join(process.cwd(), 'lib/nuggets/assets');
const asset = (name: string) => readFile(join(ASSETS, name));

let loaded: Promise<{
  fonts: { name: string; data: Buffer; weight: 400 | 500 | 700 | 800; style: 'normal' }[];
  logo: string;
}> | null = null;

function loadAssets() {
  loaded ??= (async () => ({
    fonts: [
      { name: 'DM Sans', data: await asset('dm-sans-500.ttf'), weight: 500, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-700.ttf'), weight: 700, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-800.ttf'), weight: 800, style: 'normal' },
      { name: 'Allura', data: await asset('allura-400.ttf'), weight: 400, style: 'normal' },
      { name: 'Playfair', data: await asset('playfair-900.ttf'), weight: 800, style: 'normal' },
    ],
    logo: `data:image/png;base64,${(await asset('dclogo-white.png')).toString('base64')}`,
  }))();
  return loaded;
}

// ── Decorations ─────────────────────────────────────────────────────────────────

type Tone = 'navy' | 'white' | 'gold';
const BALLOON: Record<Tone, string> = {
  navy: 'radial-gradient(circle at 34% 28%, #6b78b8 0%, #26306e 22%, #0a0f2e 60%, #03051a 100%)',
  white: 'radial-gradient(circle at 34% 28%, #ffffff 0%, #f4f5fa 35%, #d5d9e8 75%, #aeb4cc 100%)',
  gold: 'radial-gradient(circle at 34% 28%, #fff1cc 0%, #f2c060 30%, #e3a83a 60%, #9c6a17 100%)',
};

function Balloon({ x, y, size, tone, string = true }: { x: number; y: number; size: number; tone: Tone; string?: boolean }) {
  const h = Math.round(size * 1.18);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: h + (string ? size : 0), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: size, height: h, borderRadius: '50%', background: BALLOON[tone], boxShadow: '0 10px 24px rgba(10,15,46,0.18)' }} />
      {string && <div style={{ width: 2, height: size, background: GOLD, opacity: 0.8 }} />}
    </div>
  );
}

// Fixed-seed scatter so the same flyer always renders the same confetti.
function confetti(seed: number, count: number, box: { x: number; y: number; w: number; h: number }) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: count }, () => ({
    x: Math.round(box.x + rand() * box.w),
    y: Math.round(box.y + rand() * box.h),
    r: Math.round(3 + rand() * 7),
    o: 0.35 + rand() * 0.6,
    gold: rand() < 0.4,
  }));
}

const DOTS = [
  ...confetti(7, 22, { x: 30, y: 20, w: 480, h: 70 }),
  ...confetti(11, 18, { x: 840, y: 440, w: 220, h: 260 }),
  ...confetti(19, 14, { x: 820, y: 1110, w: 240, h: 110 }),
  ...confetti(23, 14, { x: 20, y: 660, w: 180, h: 260 }),
];

// Thin ribbon dashes, scattered and tilted.
const RIBBONS = [
  { x: 50, y: 780, a: -30 }, { x: 120, y: 860, a: 25 },
  { x: 960, y: 560, a: 40 }, { x: 990, y: 720, a: -25 },
  { x: 600, y: 50, a: 20 }, { x: 730, y: 250, a: -35 },
];

// ── Text helpers ────────────────────────────────────────────────────────────────

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function nameSize(name: string) {
  const n = name.length;
  return n <= 16 ? 60 : n <= 22 ? 52 : n <= 28 ? 44 : 38;
}

function initials(name: string) {
  return name.replace(/^(bro|brother|mr|dr|pst|pastor|deacon|elder)\.?\s+/i, '')
    .split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
}

// ── Render ──────────────────────────────────────────────────────────────────────

const RING = 520;   // outer diameter of the photo ring
const RING_TOP = 280;

export async function renderBirthdayFlyer(flyer: FlyerData) {
  const { fonts, logo } = await loadAssets();
  const [year, month, day] = flyer.date.split('-');
  const name = flyer.name.toUpperCase();

  const image = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'DM Sans', background: 'white' }}>
        {DOTS.map((d, i) => (
          <div key={`d${i}`} style={{ position: 'absolute', left: d.x, top: d.y, width: d.r, height: d.r, borderRadius: '50%', background: d.gold ? GOLD : NAVY, opacity: d.o }} />
        ))}
        {RIBBONS.map((r, i) => (
          <div key={`r${i}`} style={{ position: 'absolute', left: r.x, top: r.y, width: 44, height: 5, borderRadius: 3, background: i % 2 === 0 ? GOLD : NAVY, transform: `rotate(${r.a}deg)` }} />
        ))}

        {/* Balloons — top-right cluster */}
        <Balloon x={930} y={-40} size={150} tone="white" />
        <Balloon x={800} y={-70} size={140} tone="navy" />
        <Balloon x={960} y={110} size={130} tone="navy" />
        <Balloon x={860} y={70} size={120} tone="gold" />
        <Balloon x={1000} y={250} size={110} tone="white" />
        {/* left-middle cluster */}
        <Balloon x={36} y={380} size={92} tone="navy" />
        <Balloon x={108} y={360} size={86} tone="white" />
        <Balloon x={70} y={440} size={84} tone="gold" string={false} />
        {/* bottom-right cluster */}
        <Balloon x={890} y={880} size={92} tone="white" />
        <Balloon x={950} y={930} size={88} tone="navy" />
        <Balloon x={870} y={960} size={80} tone="gold" string={false} />
        {/* bottom-left, partly off the page */}
        <Balloon x={-40} y={1190} size={150} tone="navy" string={false} />
        <Balloon x={90} y={1230} size={130} tone="white" string={false} />

        {/* Tagline */}
        <div style={{ position: 'absolute', top: 110, left: 80, width: 600, display: 'flex', flexDirection: 'column' }}>
          <div style={{ width: 320, height: 5, background: NAVY, marginBottom: 22 }} />
          <div style={{ fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.35, letterSpacing: 0.5 }}>{flyer.tagline.toUpperCase()}</div>
        </div>

        {/* Photo: navy ring with a fine navy outer line */}
        <div style={{ position: 'absolute', top: RING_TOP, left: (FLYER_WIDTH - RING) / 2, width: RING, height: RING, borderRadius: '50%', border: `3px solid ${NAVY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'white', boxShadow: '0 24px 60px rgba(10,15,46,0.18)' }}>
          {/* Satori won't clip to a rounded parent, so the photo is rounded itself */}
          <div style={{ width: RING - 26, height: RING - 26, borderRadius: '50%', border: `12px solid ${NAVY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: NAVY }}>
            {flyer.photo ? (
              <img src={flyer.photo.src} width={RING - 50} height={RING - 50} style={{ width: RING - 50, height: RING - 50, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top' }} />
            ) : (
              <div style={{ fontFamily: 'Playfair', fontSize: 180, color: 'white' }}>{initials(flyer.name)}</div>
            )}
          </div>
        </div>

        {/* Happy / BIRTHDAY / name / date */}
        <div style={{ position: 'absolute', top: RING_TOP + RING + 10, left: 0, right: 0, bottom: 118, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontFamily: 'Allura', fontSize: 104, color: NAVY, lineHeight: 0.9, marginBottom: -8 }}>Happy</div>
            <div style={{ fontSize: 124, fontWeight: 800, color: NAVY, letterSpacing: 4, lineHeight: 1 }}>BIRTHDAY</div>
          </div>
          <div style={{ display: 'flex', padding: '12px 48px', borderRadius: 999, background: NAVY, color: 'white', fontSize: nameSize(name), fontWeight: 800, letterSpacing: 3, boxShadow: '0 12px 28px rgba(10,15,46,0.25)' }}>
            {name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 32, fontWeight: 700, color: NAVY, letterSpacing: 8 }}>
            <div style={{ width: 70, height: 3, background: NAVY, marginRight: 26 }} />
            <div style={{ display: 'flex' }}>{MONTHS[Number(month) - 1]}</div>
            <div style={{ width: 76, height: 76, borderRadius: '50%', background: NAVY, margin: '0 26px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: 'white', letterSpacing: 0 }}>{day}</div>
            <div style={{ display: 'flex' }}>{year}</div>
            <div style={{ width: 70, height: 3, background: NAVY, marginLeft: 26 }} />
          </div>
        </div>

        {/* Signature — a small mark, no footer bar, so the page stays light */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={logo} width={36} height={36} />
          </div>
          <div style={{ fontSize: 23, fontWeight: 800, color: NAVY, letterSpacing: 1, marginLeft: 14 }}>Authentic Men</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'rgba(10,15,46,0.6)', letterSpacing: 4, marginLeft: 16 }}>DOMINION CITY · AKWA IBOM</div>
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
