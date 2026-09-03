'use client';

import { useState } from 'react';
import { Cake, Heart, Copy, Check, X } from 'lucide-react';
import { celebrationMessage, type Celebration } from '../_lib';
import { inputCls } from './shared';

export function CelebrationMessageModal({
    celebration,
    onClose,
}: {
    celebration: Celebration;
    onClose: () => void;
}) {
    const [message, setMessage] = useState(() => celebrationMessage(celebration));
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        await navigator.clipboard.writeText(message);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    const c = celebration;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            c.type === 'birthday' ? 'bg-amber-50' : 'bg-rose-50'
                        }`}>
                            {c.type === 'birthday'
                                ? <Cake className="w-4 h-4 text-amber-600" />
                                : <Heart className="w-4 h-4 text-rose-600" />}
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-serif font-bold text-stone-900 text-base truncate">{c.member.full_name}</h3>
                            <p className="text-xs text-stone-400">
                                {c.type === 'birthday' ? 'Birthday' : 'Anniversary'} · {c.label}
                            </p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700 transition-colors shrink-0">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-2">
                    <label className="block text-sm font-medium text-stone-700">Message</label>
                    <textarea
                        rows={5}
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        className={`${inputCls} resize-none`}
                    />
                    <p className="text-xs text-stone-400">Edit as needed, then copy and paste into the WhatsApp group.</p>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-stone-100 flex gap-3">
                    <button
                        type="button"
                        onClick={handleCopy}
                        className={`flex-1 flex items-center justify-center gap-2 cursor-pointer font-semibold py-2.5 rounded-lg text-sm transition-colors ${
                            copied ? 'bg-emerald-600 text-white' : 'bg-gold hover:bg-gold-dark text-stone-950'
                        }`}
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copied' : 'Copy message'}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-lg border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
