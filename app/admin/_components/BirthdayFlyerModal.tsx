'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, ImageOff, RefreshCw, Share2, X } from 'lucide-react';
import { dataLayer } from '@/lib/data';
import { celebrationMessage, flyerTagline, type Celebration } from '../_lib';
import { inputCls } from './shared';

const TAGLINE_MAX = 140;
const NAME_MAX = 32;

function saveFile(file: File) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Preview, tweak and share a birthday flyer for one member.
export function BirthdayFlyerModal({ celebration, onClose }: { celebration: Celebration; onClose: () => void }) {
    const m = celebration.member;
    const [name, setName] = useState(m.full_name.slice(0, NAME_MAX));
    const [tagline, setTagline] = useState(() => flyerTagline(m).slice(0, TAGLINE_MAX));
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [busy, setBusy] = useState(true); // the first draw starts on open
    const [error, setError] = useState('');

    const slug = m.full_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Draw the flyer; state is only set in the promise callbacks, so the
    // opening draw can run from an effect.
    const draw = useCallback((input: { name: string; tagline: string }) =>
        dataLayer.birthdayFlyer(m.id, { ...input, date: celebration.date })
            .then(blob => {
                setFile(new File([blob], `happy-birthday-${slug}.png`, { type: 'image/png' }));
                setPreview(URL.createObjectURL(blob));
            })
            .catch(err => setError(err instanceof Error ? err.message : 'Could not make the flyer.'))
            .finally(() => setBusy(false)),
    [m.id, celebration.date, slug]);

    // Draw once on open with the starting text.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- later redraws are on request
    useEffect(() => { draw({ name, tagline }); }, [draw]);

    function redraw() {
        setBusy(true);
        setError('');
        draw({ name, tagline });
    }

    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

    // On a phone this opens the share sheet → WhatsApp. The caption is copied
    // too, because some apps drop text shared alongside an image.
    async function share() {
        if (!file) return;
        const caption = celebrationMessage(celebration);
        navigator.clipboard.writeText(caption).catch(() => null);
        try {
            if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: caption });
            else saveFile(file);
        } catch (err) {
            if (!(err instanceof DOMException && err.name === 'AbortError')) setError('Could not share the flyer.');
        }
    }

    const dirty = file !== null && !busy;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 py-6" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-full overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                    <div className="min-w-0">
                        <h3 className="font-serif font-bold text-stone-900 text-base truncate">Birthday flyer · {m.full_name}</h3>
                        <p className="text-xs text-stone-400">{celebration.label} · ready to share in the WhatsApp group</p>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close" className="text-stone-400 hover:text-stone-700 transition-colors shrink-0">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                    {/* Preview */}
                    <div className="relative w-full aspect-[4/5] rounded-lg bg-stone-100 overflow-hidden">
                        {preview && (
                            // eslint-disable-next-line @next/next/no-img-element -- a local blob URL
                            <img src={preview} alt={`Birthday flyer for ${m.full_name}`} className="w-full h-full object-cover" />
                        )}
                        {busy && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/60 text-sm text-stone-500">
                                Drawing the flyer…
                            </div>
                        )}
                    </div>

                    {/* Text */}
                    <div className="space-y-4">
                        {!m.photo_url && (
                            <div className="flex gap-2.5 rounded-lg bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
                                <ImageOff className="w-4 h-4 shrink-0 mt-0.5" />
                                <p>
                                    There&rsquo;s no photo on his record, so the flyer shows his initials.{' '}
                                    <Link href={`/admin/directory/${m.id}`} className="font-medium underline">Add one on his profile</Link>.
                                </p>
                            </div>
                        )}
                        <div className="space-y-1.5">
                            <label htmlFor="flyer-name" className="block text-sm font-medium text-stone-700">Name on the flyer</label>
                            <input id="flyer-name" value={name} maxLength={NAME_MAX} onChange={e => setName(e.target.value)} className={inputCls} />
                            <p className="text-xs text-stone-400">Add a title if you like — &ldquo;Bro.&rdquo;, &ldquo;Dr.&rdquo;, &ldquo;Deacon&rdquo;.</p>
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="flyer-tagline" className="block text-sm font-medium text-stone-700">Tagline</label>
                            <textarea id="flyer-tagline" rows={3} value={tagline} maxLength={TAGLINE_MAX} onChange={e => setTagline(e.target.value)} className={`${inputCls} resize-none`} />
                            <p className="text-xs text-stone-400">{tagline.length}/{TAGLINE_MAX} · from his occupation — edit freely.</p>
                        </div>
                        <button
                            type="button"
                            onClick={redraw}
                            disabled={busy || !name.trim()}
                            className="inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Update preview
                        </button>
                        {error && <p className="text-sm text-red-600">{error}</p>}
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-stone-100 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={share}
                        disabled={!dirty}
                        className="flex-1 flex items-center justify-center gap-2 cursor-pointer font-semibold py-2.5 rounded-lg text-sm transition-colors bg-gold hover:bg-gold-dark text-stone-950 disabled:opacity-50"
                    >
                        <Share2 className="w-4 h-4" />
                        Share flyer
                    </button>
                    <button
                        type="button"
                        onClick={() => file && saveFile(file)}
                        disabled={!dirty}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-stone-200 text-stone-700 text-sm hover:bg-stone-50 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                        <Download className="w-4 h-4" />
                        Download
                    </button>
                </div>
            </div>
        </div>
    );
}
