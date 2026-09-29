'use client';

import { useState } from 'react';
import { Ban, ImagePlus, Trash2 } from 'lucide-react';
import { dataLayer, type NuggetPhoto } from '@/lib/data';
import { inputCls } from './shared';

// Preacher photos for the nugget cards. A nugget's photo_url is:
//   null   → the built-in Pastor Emeka photo
//   'none' → no photo
//   a URL  → a photo from this library

export const BUILT_IN_THUMB = '/nuggets/pastor-emeka-thumb.png';

// The order photos rotate in when a new batch of nuggets is created.
export function rotationOrder(photos: NuggetPhoto[]): (string | null)[] {
  return [null, ...photos.map((p) => p.url)];
}

const tile = (active: boolean) =>
  `relative shrink-0 w-16 h-20 rounded-lg overflow-hidden border-2 transition-colors cursor-pointer bg-[#0a0f2e] ${
    active ? 'border-gold' : 'border-transparent hover:border-stone-300'
  }`;

/* eslint-disable @next/next/no-img-element -- small admin thumbnails from storage */

export function PhotoPicker({
  value,
  photos,
  onChange,
  disabled,
}: {
  value: string | null;
  photos: NuggetPhoto[];
  onChange: (url: string | null) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <button type="button" disabled={disabled} onClick={() => onChange(null)} className={tile(value === null)} title="Pastor Emeka (built-in)">
        <img src={BUILT_IN_THUMB} alt="Pastor Emeka" className="w-full h-full object-contain object-bottom" />
      </button>
      {photos.map((p) => (
        <button key={p.id} type="button" disabled={disabled} onClick={() => onChange(p.url)} className={tile(value === p.url)} title={p.label ?? 'Photo'}>
          <img src={p.url} alt={p.label ?? 'Photo'} className="w-full h-full object-contain object-bottom" />
        </button>
      ))}
      <button type="button" disabled={disabled} onClick={() => onChange('none')} className={`${tile(value === 'none')} flex items-center justify-center`} title="No photo">
        <Ban className="w-5 h-5 text-white/50" />
      </button>
    </div>
  );
}

export function PhotoLibrary({ photos, canWrite, onChange }: { photos: NuggetPhoto[]; canWrite: boolean; onChange: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      await dataLayer.addNuggetPhoto(file, label);
      setFile(null);
      setLabel('');
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(p: NuggetPhoto) {
    if (!window.confirm('Remove this photo from the library? Cards already using it will show no photo.')) return;
    await dataLayer.deleteNuggetPhoto(p.id).catch(() => null);
    onChange();
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 sm:p-6">
      <h3 className="font-semibold text-stone-900">Card photos</h3>
      <p className="text-sm text-stone-400 mt-0.5 mb-4">
        New nuggets rotate through these photos. You can also pick a photo for any single nugget on its sermon page.
      </p>

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="w-28">
          <div className="h-36 rounded-xl bg-[#0a0f2e] overflow-hidden">
            <img src={BUILT_IN_THUMB} alt="Pastor Emeka" className="w-full h-full object-contain object-bottom" />
          </div>
          <p className="text-xs text-stone-500 mt-1.5 truncate">Pastor Emeka &middot; built-in</p>
        </div>
        {photos.map((p) => (
          <div key={p.id} className="w-28">
            <div className="relative h-36 rounded-xl bg-[#0a0f2e] overflow-hidden group">
              <img src={p.url} alt={p.label ?? 'Photo'} className="w-full h-full object-contain object-bottom" />
              {canWrite && (
                <button
                  onClick={() => remove(p)}
                  aria-label="Remove photo"
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-black/50 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <p className="text-xs text-stone-500 mt-1.5 truncate">{p.label || 'Photo'}</p>
          </div>
        ))}
      </div>

      {canWrite && (
        <div className="rounded-xl bg-stone-50 border border-stone-100 p-4 space-y-3">
          <p className="text-xs text-stone-500 leading-relaxed">
            <span className="font-semibold text-stone-700">Best results: a PNG cut-out with no background.</span> On an iPhone,
            open the photo, press and hold on the pastor until he lifts out, then tap Share &rarr; Save Image. On a computer,
            remove.bg does the same for free. Ordinary photos work, but will show as a box.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-600 cursor-pointer hover:bg-stone-50">
              <ImagePlus className="w-4 h-4" />
              {file ? file.name : 'Choose photo'}
              <input type="file" accept="image/png,image/webp,image/jpeg" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Label, e.g. Pastor Emeka — smiling"
              className={`${inputCls} flex-1 min-w-48 !py-2 !text-sm`}
            />
            <button onClick={upload} disabled={!file || busy} className="px-4 py-2 rounded-lg bg-gold text-stone-950 text-sm font-semibold disabled:opacity-60 cursor-pointer">
              {busy ? 'Uploading…' : 'Add photo'}
            </button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
