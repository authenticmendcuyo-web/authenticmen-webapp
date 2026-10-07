/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- Satori renders plain <img>, not next/image */
import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { BuiltInPhoto } from '@/lib/data/types';

// The nugget card — a 1080×1350 (4:5) PNG sized for WhatsApp and Instagram,
// styled after DC HQ's conference nuggets: the preacher on a lit stage washed
// in the brand gradient (navy → royal blue), a white condensed headline, the
// rest of the quote in gold, and a footer bar. Every card uses this one
// layout; only the photo changes. Rendered with next/og (Satori): flexbox
// only, inline styles, and every element with more than one child needs
// display:flex.

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const NAVY = '#0a0f2e';
const BODY = '#f5bd52';
const FOOT = 96;   // footer bar height

// A preacher photo, ideally a cut-out PNG with a transparent background.
export type CardPhoto = { src: string; width: number; height: number };

export type CardData = {
  quote: string;
  scripture: string | null;
  speaker: string | null;
  sermonTitle: string | null;
  // 'default' = the built-in blue-suit photo (only on Pastor Emeka's
  // messages); 'grey' / 'smile' = another built-in photo, chosen by an admin.
  photo: 'default' | BuiltInPhoto | CardPhoto | null;
};

const ASSETS = join(process.cwd(), 'lib/nuggets/assets');
const asset = (name: string) => readFile(join(ASSETS, name));
const dataUri = async (name: string, mime: string) => `data:${mime};base64,${(await asset(name)).toString('base64')}`;

// Loaded once per server instance.
type Font = { name: string; data: Buffer; weight: 400 | 500 | 700 | 800; style: 'normal' };
type Assets = { fonts: Font[]; stage: string; logo: string; pastors: Record<'blue' | BuiltInPhoto, CardPhoto> };
let loaded: Promise<Assets> | null = null;

function loadAssets() {
  loaded ??= (async () => ({
    fonts: [
      { name: 'DM Sans', data: await asset('dm-sans-500.ttf'), weight: 500, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-700.ttf'), weight: 700, style: 'normal' },
      { name: 'DM Sans', data: await asset('dm-sans-800.ttf'), weight: 800, style: 'normal' },
      { name: 'Anton', data: await asset('anton-400.ttf'), weight: 400, style: 'normal' },
      { name: 'Barlow Condensed', data: await asset('barlow-condensed-700.ttf'), weight: 700, style: 'normal' },
    ],
    stage: await dataUri('stage.jpg', 'image/jpeg'),
    logo: await dataUri('dclogo-white.png', 'image/png'),
    // Built-in cut-outs of Pastor Emeka.
    pastors: {
      blue: { src: await dataUri('pastor-emeka-3.png', 'image/png'), width: 535, height: 729 },
      grey: { src: await dataUri('pastor-emeka-2.png', 'image/png'), width: 566, height: 680 },
      smile: { src: await dataUri('pastor-emeka-4.png', 'image/png'), width: 626, height: 614 },
    },
  }))();
  return loaded;
}

// The photo to draw: the one an admin chose for the message, the built-in
// blue-suit photo on Pastor Emeka's messages, or none.
function cardPhoto(card: CardData, pastors: Assets['pastors']): CardPhoto | null {
  if (card.photo === 'default') return card.speaker && /emeka/i.test(card.speaker) ? pastors.blue : null;
  if (typeof card.photo === 'string') return pastors[card.photo];
  return card.photo;
}

function fit(photo: CardPhoto, maxW: number, maxH: number) {
  const scale = Math.min(maxW / photo.width, maxH / photo.height);
  return { width: Math.round(photo.width * scale), height: Math.round(photo.height * scale) };
}

// "Pastor Emeka Eze" → "EMEKA EZE" for the signature line.
function signatureName(speaker: string) {
  return speaker.replace(/^(pastor|pst\.?|rev\.?|reverend)\s+/i, '').trim().toUpperCase();
}

// "Jesus is Alive Service (2)" → "Jesus is Alive Service" — part numbers read
// as clutter on a shared card.
function footerTitle(title: string) {
  const clean = title.replace(/\s*\(\d+\)\s*$/, '').trim();
  return clean.length > 34 ? clean.slice(0, 32).trimEnd() + '…' : clean;
}

// "God is not looking for a crowd. He is looking for one man…" →
// headline "God is not looking for a crowd." + body "He is looking for…".
// Splits only at a sentence end (not a colon, which would strand the clause
// that explains it). Short single-sentence quotes are all headline; long
// ones all body.
function splitQuote(quote: string) {
  const m = quote.match(/^([^]{12,90}?[.!?])\s+([^]+)$/);
  if (m) return { head: m[1], body: m[2] };
  return quote.length <= 90 ? { head: quote, body: '' } : { head: '', body: quote };
}

// Rough line count for word-wrapped text; em = average letter width.
function lineCount(text: string, size: number, em: number, width: number) {
  const perLine = Math.floor(width / (size * em));
  let lines = 1, used = 0;
  for (const word of text.split(/\s+/)) {
    const len = word.length + (used ? 1 : 0);
    if (used + len > perLine && used) { lines++; used = word.length; } else used += len;
  }
  return lines;
}

const TEXT_W = 936;
const SPEAKER_H = 56;   // the "— PST. EMEKA" line and its margin
const SIZES = [[92, 48], [84, 46], [76, 44], [70, 42], [64, 40], [58, 38], [52, 36], [48, 34], [44, 32]] as const;

// The largest headline/body sizes whose wrapped height fits in maxH.
// Estimates run slightly wide (caps ≈ 0.47em, DM Sans bold ≈ 0.57em) so a
// real line rarely wraps more than counted.
function fitText(head: string, body: string, maxH: number, hasSpeaker: boolean) {
  for (const [h, b] of SIZES) {
    const headH = head ? lineCount(head, h, 0.47, TEXT_W) * h * 0.98 + 18 : 0;
    const bodyH = body ? lineCount(body, b, 0.57, TEXT_W) * b * 1.12 : 0;
    if (headH + bodyH + (hasSpeaker ? SPEAKER_H : 0) <= maxH) return { head: h, body: b };
  }
  return { head: SIZES[SIZES.length - 1][0], body: SIZES[SIZES.length - 1][1] };
}

function nuggetCard(card: CardData, { stage, logo, pastors }: Assets) {
  const photo = cardPhoto(card, pastors);
  const fig = photo && fit(photo, 760, 660);
  // The words sit under the photo, anchored to the bottom so a longer quote
  // rises over the faded part of the photo; with no photo they take the middle.
  const text = photo ? { top: 700, bottom: FOOT + 60 } : { top: 300, bottom: FOOT + 150 };

  const { head, body } = splitQuote(card.quote);
  const scripture = card.scripture ? ` (${card.scripture})` : '';
  const size = fitText(
    body ? head : head + scripture,
    body ? body + scripture : '',
    CARD_HEIGHT - text.top - text.bottom,
    !!card.speaker,
  );

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: NAVY, fontFamily: 'DM Sans' }}>
      <img src={stage} width={CARD_WIDTH} height={CARD_HEIGHT} style={{ position: 'absolute', left: 0, top: 0 }} />

      {photo && fig && (
        <>
          {/* A glow behind him, then the photo, fading into the brand blue below */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: CARD_WIDTH, height: CARD_HEIGHT, display: 'flex', background: 'radial-gradient(circle at 50% 32%, rgba(120,150,255,0.55) 0%, rgba(91,124,250,0.18) 25%, rgba(26,51,192,0) 50%)' }} />
          <img src={photo.src} width={fig.width} height={fig.height} style={{ position: 'absolute', left: Math.round((CARD_WIDTH - fig.width) / 2), top: 170 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 560, height: CARD_HEIGHT - 560, display: 'flex', background: `linear-gradient(180deg, rgba(22,40,160,0) 0%, rgba(22,40,160,0.9) 30%, rgba(16,28,110,0.95) 60%, ${NAVY} 100%)` }} />
        </>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, display: 'flex', background: 'linear-gradient(180deg, rgba(10,15,46,0) 0%, rgba(10,15,46,0.25) 40%, rgba(10,15,46,0.85) 100%)' }} />

      {/* Header: our mark left, the church right */}
      <div style={{ position: 'absolute', top: 60, left: 64, right: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 50, color: 'white', letterSpacing: 1, lineHeight: 1 }}>AUTHENTIC MEN</div>
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 6 }}>
            <div style={{ display: 'flex', fontSize: 15, fontWeight: 800, color: 'white', letterSpacing: 6 }}>DAILY NUGGET</div>
            <div style={{ width: 70, height: 2, background: BODY, marginLeft: 14 }} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src={logo} width={64} height={64} />
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 10 }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: 'white', lineHeight: 1 }}>Dominion City</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.75)', letterSpacing: 4, marginTop: 5 }}>AKWA IBOM</div>
          </div>
        </div>
      </div>

      {/* The words */}
      <div style={{ position: 'absolute', left: 72, width: TEXT_W, top: text.top, bottom: text.bottom, display: 'flex', flexDirection: 'column', justifyContent: photo ? 'flex-end' : 'center' }}>
        {head && (
          <div style={{ display: 'flex', fontFamily: 'Barlow Condensed', fontWeight: 700, fontSize: size.head, color: 'white', lineHeight: 0.98, letterSpacing: -0.5, marginBottom: body ? 18 : 0, flexShrink: 0 }}>
            {head.toUpperCase()}{body ? '' : scripture.toUpperCase()}
          </div>
        )}
        {body && (
          <div style={{ display: 'flex', fontSize: size.body, fontWeight: 800, color: BODY, lineHeight: 1.12, letterSpacing: -0.3, flexShrink: 0 }}>
            {body}{scripture}
          </div>
        )}
        {card.speaker && (
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 30, flexShrink: 0 }}>
            <div style={{ width: 40, height: 3, background: 'white', marginRight: 14 }} />
            <div style={{ fontSize: 20, fontWeight: 800, color: 'white', letterSpacing: 5 }}>{`PST. ${signatureName(card.speaker)}`}</div>
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: FOOT, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px', background: 'rgba(10,15,46,0.92)', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 26, color: 'white', letterSpacing: 1 }}>AUTHENTIC MEN</div>
          <div style={{ width: 1, height: 26, background: 'rgba(255,255,255,0.35)', margin: '0 18px' }} />
          <div style={{ display: 'flex', fontSize: 19, fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>authenticmendcuyo.com</div>
          {card.sermonTitle && <div style={{ width: 1, height: 26, background: 'rgba(255,255,255,0.35)', margin: '0 18px' }} />}
          {card.sermonTitle && (
            <div style={{ display: 'flex', fontSize: 17, fontWeight: 500, color: 'rgba(255,255,255,0.65)', maxWidth: 330 }}>{footerTitle(card.sermonTitle)}</div>
          )}
        </div>
        <div style={{ display: 'flex', border: '2px solid rgba(255,255,255,0.8)', borderRadius: 6 }}>
          <div style={{ display: 'flex', padding: '6px 12px', fontSize: 15, fontWeight: 800, color: NAVY, background: 'white', letterSpacing: 2 }}>DAILY</div>
          <div style={{ display: 'flex', padding: '6px 12px', fontSize: 15, fontWeight: 800, color: 'white', letterSpacing: 2 }}>NUGGET</div>
        </div>
      </div>
    </div>
  );
}

export async function renderNuggetCard(card: CardData, cacheControl = 'no-store') {
  const assets = await loadAssets();
  const image = new ImageResponse(
    nuggetCard(card, assets),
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
