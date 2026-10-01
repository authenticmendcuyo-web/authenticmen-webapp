/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- Satori renders plain <img>, not next/image */
import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { NuggetDesign } from '@/lib/data/types';

// The nugget card — a 1080×1350 (4:5) PNG sized for WhatsApp and Instagram,
// in two designs to alternate between: 'dark' (the original) and 'light'. Rendered with next/og (Satori): flexbox only, inline styles, and
// every element with more than one child needs display:flex.

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const NAVY = '#0a0f2e';
const GOLD = '#e3a83a';

// A preacher photo, ideally a cut-out PNG with a transparent background.
export type CardPhoto = { src: string; width: number; height: number };

export type CardData = {
  quote: string;
  scripture: string | null;
  speaker: string | null;
  sermonTitle: string | null;
  // 'default' = the built-in Pastor Emeka photo (only on his messages)
  photo: 'default' | CardPhoto | null;
  design: NuggetDesign;
};

// The photo sits bottom-right inside this box, keeping its proportions.
const PHOTO_MAX_W = 620;
const PHOTO_MAX_H = 650;

const ASSETS = join(process.cwd(), 'lib/nuggets/assets');
const asset = (name: string) => readFile(join(ASSETS, name));
const dataUri = async (name: string, mime: string) => `data:${mime};base64,${(await asset(name)).toString('base64')}`;

// Loaded once per server instance.
type Assets = {
  fonts: { name: string; data: Buffer; weight: 400 | 500 | 700 | 800; style: 'normal' }[];
  backdrop: string; logo: string; pastor: string;
};
let loaded: Promise<Assets> | null = null;

function loadAssets() {
  loaded ??= (async () => ({
    fonts: [
      { name: 'DM Sans', data: await asset('dm-sans-500.ttf'), weight: 500, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-700.ttf'), weight: 700, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-800.ttf'), weight: 800, style: 'normal' },
      { name: 'Allura', data: await asset('allura-400.ttf'), weight: 400, style: 'normal' },
      { name: 'Playfair', data: await asset('playfair-900.ttf'), weight: 800, style: 'normal' },
    ],
    backdrop: await dataUri('backdrop.jpg', 'image/jpeg'),
    logo: await dataUri('dclogo-white.png', 'image/png'),
    pastor: await dataUri('pastor-emeka.png', 'image/png'),
  }))();
  return loaded;
}

// "Pastor Emeka Eze" → "EMEKA EZE" for the signature line.
function signatureName(speaker: string) {
  return speaker.replace(/^(pastor|pst\.?|rev\.?|reverend)\s+/i, '').trim().toUpperCase();
}

// "Jesus is Alive Service (2)" → "Jesus is Alive Service" — part numbers read
// as clutter on a shared card.
function footerTitle(title: string) {
  const clean = title.replace(/\s*\(\d+\)\s*$/, '').trim();
  return clean.length > 42 ? clean.slice(0, 40).trimEnd() + '…' : clean;
}

function quoteSize(quote: string) {
  const n = quote.length;
  return n <= 60 ? 68 : n <= 100 ? 60 : n <= 140 ? 52 : n <= 190 ? 46 : 40;
}

// ── Dark: the original — blurred stage, navy wash, the preacher cut out on the right ──

function darkCard(card: CardData, { backdrop, logo, pastor }: Assets) {
  // The built-in photo is Pastor Emeka's — only shown on his messages.
  const photo = cardPhoto(card, pastor);
  const scale = photo ? Math.min(PHOTO_MAX_W / photo.width, PHOTO_MAX_H / photo.height) : 0;
  const showPastor = !!photo;
  // Without the photo the quote has the whole card, so it can be larger.
  const size = Math.round(quoteSize(card.quote) * (showPastor ? 1 : 1.2));

  return (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: NAVY, fontFamily: 'DM Sans' }}>
        {/* Backdrop: the blurred stage, washed in navy with a warm gold glow */}
        <img src={backdrop} width={CARD_WIDTH} height={CARD_HEIGHT} style={{ position: 'absolute', top: 0, left: 0, width: CARD_WIDTH, height: CARD_HEIGHT }} />
        <div style={{ position: 'absolute', top: 0, left: 0, width: CARD_WIDTH, height: CARD_HEIGHT, display: 'flex', background: 'linear-gradient(180deg, rgba(10,15,46,0.92) 0%, rgba(10,15,46,0.78) 45%, rgba(10,15,46,0.96) 100%)' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, width: CARD_WIDTH, height: CARD_HEIGHT, display: 'flex', background: 'radial-gradient(circle at 80% 68%, rgba(227,168,58,0.26) 0%, rgba(227,168,58,0) 40%)' }} />

        {photo && (
          <img
            src={photo.src}
            width={Math.round(photo.width * scale)}
            height={Math.round(photo.height * scale)}
            style={{ position: 'absolute', right: 0, bottom: 92 }}
          />
        )}

        {/* Header */}
        <div style={{ position: 'absolute', top: 60, left: 64, right: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <img src={logo} width={76} height={76} />
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 18 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: 'white', letterSpacing: 1 }}>Authentic Men</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: GOLD, letterSpacing: 5, marginTop: 2 }}>DOMINION CITY · AKWA IBOM</div>
            </div>
          </div>
        </div>

        {/* Quote */}
        <div style={{ position: 'absolute', top: 210, ...(showPastor ? {} : { bottom: 260 }), left: 64, width: showPastor ? 580 : 952, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'Playfair', fontSize: 240, fontWeight: 800, color: GOLD, lineHeight: 1, height: 130, marginLeft: -6, marginTop: -10 }}>“</div>
          <div style={{ fontSize: size, fontWeight: 800, color: 'white', lineHeight: 1.16, letterSpacing: -0.5 }}>{card.quote}</div>
          {card.scripture && (
            <div style={{ display: 'flex', alignItems: 'center', marginTop: 34 }}>
              <div style={{ width: 44, height: 4, background: GOLD, marginRight: 16 }} />
              <div style={{ fontSize: 28, fontWeight: 700, color: GOLD, letterSpacing: 1 }}>{card.scripture}</div>
            </div>
          )}
        </div>

        {/* Signature */}
        {card.speaker && (
          <div style={{ position: 'absolute', left: 64, bottom: 140, display: 'flex', alignItems: 'flex-end' }}>
            <div style={{ fontFamily: 'Allura', fontSize: 84, color: GOLD, lineHeight: 1, marginRight: 12 }}>Pst.</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: 'white', letterSpacing: 2, marginBottom: 12 }}>{signatureName(card.speaker)}</div>
          </div>
        )}

        {/* Footer */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 64px', background: NAVY, borderTop: `3px solid ${GOLD}` }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'white', letterSpacing: 1 }}>authenticmendcuyo.com</div>
          {card.sermonTitle && (
            <div style={{ display: 'flex', fontSize: 20, fontWeight: 500, color: 'rgba(255,255,255,0.6)', maxWidth: 560 }}>
              {`From “${footerTitle(card.sermonTitle)}”`}
            </div>
          )}
        </div>
      </div>
  );
}

// The photo to draw: a library photo, the built-in Pastor Emeka photo on his
// messages, or none.
function cardPhoto(card: CardData, pastor: string): CardPhoto | null {
  if (card.photo !== 'default') return card.photo;
  return card.speaker && /emeka/i.test(card.speaker) ? { src: pastor, width: 676, height: 734 } : null;
}

// ── Light: an editorial page — off-white paper, a big serif quote, and the
// preacher standing in a navy disc in the corner, head rising past its rim.
// Navy throughout; gold only as a fine rule and the disc's outline.

const PAPER = '#fbfaf7';
const INK_SOFT = 'rgba(10,15,46,0.55)';
const DISC = 860;                       // navy disc, bleeding off the bottom-right corner
const DISC_LEFT = CARD_WIDTH - 620;
const DISC_TOP = CARD_HEIGHT - 560;
const FIGURE_MAX_W = 560;
const FIGURE_MAX_H = 640;

function lightCard(card: CardData, { logo, pastor }: Assets) {
  const photo = cardPhoto(card, pastor);
  const scale = photo ? Math.min(FIGURE_MAX_W / photo.width, FIGURE_MAX_H / photo.height) : 0;
  // Playfair runs wider than DM Sans; without a figure the quote can be larger.
  const size = Math.round(quoteSize(card.quote) * (photo ? 1 : 1.12));

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: PAPER, fontFamily: 'DM Sans' }}>
      {/* An oversized, barely-there quotation mark behind the words */}
      <div style={{ position: 'absolute', top: 120, left: 50, fontFamily: 'Playfair', fontSize: 640, lineHeight: 1, color: 'rgba(10,15,46,0.05)' }}>“</div>

      {/* The disc, a fine gold ring around it, and the preacher */}
      <div style={{ position: 'absolute', left: DISC_LEFT - 22, top: DISC_TOP - 22, width: DISC + 44, height: DISC + 44, borderRadius: '50%', border: `2px solid ${GOLD}`, opacity: 0.7, display: 'flex' }} />
      <div style={{ position: 'absolute', left: DISC_LEFT, top: DISC_TOP, width: DISC, height: DISC, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #1c2660 0%, ${NAVY} 60%)`, display: 'flex' }} />
      {photo && (
        <img
          src={photo.src}
          width={Math.round(photo.width * scale)}
          height={Math.round(photo.height * scale)}
          style={{ position: 'absolute', right: 20, bottom: 0 }}
        />
      )}

      {/* Header */}
      <div style={{ position: 'absolute', top: 72, left: 96, right: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={logo} width={44} height={44} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 16 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: NAVY, letterSpacing: 0.5 }}>Authentic Men</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: INK_SOFT, letterSpacing: 5, marginTop: 2 }}>DOMINION CITY · AKWA IBOM</div>
          </div>
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, color: INK_SOFT, letterSpacing: 5 }}>NUGGET</div>
      </div>

      {/* Quote */}
      <div style={{ position: 'absolute', top: 230, height: photo ? 520 : 760, left: 96, right: 96, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ width: 64, height: 5, background: GOLD, marginBottom: 36 }} />
        <div style={{ fontFamily: 'Playfair', fontSize: size, color: NAVY, lineHeight: 1.2, letterSpacing: -0.5 }}>{card.quote}</div>
        {card.scripture && (
          <div style={{ display: 'flex', marginTop: 40 }}>
            <div style={{ display: 'flex', padding: '10px 26px', borderRadius: 999, border: `2px solid ${NAVY}`, fontSize: 22, fontWeight: 700, color: NAVY, letterSpacing: 3 }}>
              {card.scripture.toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Signature, message and site — bottom left, clear of the disc */}
      <div style={{ position: 'absolute', left: 96, bottom: 80, width: DISC_LEFT - 140, display: 'flex', flexDirection: 'column' }}>
        {card.speaker && (
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <div style={{ fontFamily: 'Allura', fontSize: 72, color: NAVY, lineHeight: 1, marginRight: 10 }}>Pst.</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: NAVY, letterSpacing: 2, marginBottom: 10 }}>{signatureName(card.speaker)}</div>
          </div>
        )}
        {card.sermonTitle && (
          <div style={{ display: 'flex', fontSize: 19, fontWeight: 500, color: INK_SOFT, marginTop: 8 }}>
            {`From “${footerTitle(card.sermonTitle)}”`}
          </div>
        )}
        <div style={{ width: 48, height: 2, background: 'rgba(10,15,46,0.18)', marginTop: 26, marginBottom: 16 }} />
        <div style={{ display: 'flex', fontSize: 18, fontWeight: 700, color: INK_SOFT, letterSpacing: 1 }}>authenticmendcuyo.com</div>
      </div>
    </div>
  );
}

export async function renderNuggetCard(card: CardData, cacheControl = 'no-store') {
  const assets = await loadAssets();
  const image = new ImageResponse(
    card.design === 'light' ? lightCard(card, assets) : darkCard(card, assets),
    {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      fonts: assets.fonts,
    }
  );

  // Render fully before responding: ImageResponse streams lazily, so a render
  // error would otherwise surface only as a broken pipe and a broken <img>.
  try {
    const png = await image.arrayBuffer();
    return new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': cacheControl } });
  } catch (err) {
    console.error('Nugget card render failed:', err);
    return new Response('Could not render this card.', { status: 500 });
  }
}
