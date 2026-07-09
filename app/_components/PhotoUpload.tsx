'use client';

import { useRef, useState, useCallback } from 'react';
import Image from 'next/image';

export function PhotoUpload({
  preview,
  uploading,
  photoError,
  uploaded,
  disabled,
  onFile,
  onInvalidFile,
  label = 'Your photo',
  required = true,
}: {
  preview: string | null;
  uploading: boolean;
  photoError: string;
  uploaded: boolean;
  disabled: boolean;
  onFile: (file: File) => void;
  onInvalidFile: (message: string) => void;
  label?: string;
  required?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      onInvalidFile('Please choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onInvalidFile('That photo is too large — please choose one under 5 MB.');
      return;
    }
    onFile(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasError = !!photoError && !preview;
  const clickable = !disabled && !uploading;

  return (
    <div className="rounded-2xl border border-stone-100 overflow-hidden">
      <div className="bg-stone-50 px-5 py-3 border-b border-stone-100">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
          {label} {required && <span className="text-red-400 ml-0.5">*</span>}
        </span>
      </div>
      <div className="bg-white p-6 flex flex-col items-center gap-4">
        <div
          role="button"
          tabIndex={clickable ? 0 : -1}
          aria-label={`Upload ${label.toLowerCase()}`}
          onClick={() => clickable && inputRef.current?.click()}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && clickable) inputRef.current?.click(); }}
          onDragOver={e => { e.preventDefault(); if (clickable) setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={clickable ? onDrop : undefined}
          className={`relative w-32 h-32 rounded-full group outline-none focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 transition-transform ${isDragging ? 'scale-105' : ''} ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
        >
          {preview ? (
            <>
              <Image
                src={preview}
                alt={`${label} preview`}
                fill
                className="rounded-full object-cover"
                unoptimized
              />
              {/* Ring — amber when fully uploaded, muted while uploading */}
              <div className={`absolute inset-0 rounded-full ring-4 ring-offset-2 ring-offset-white transition-colors ${uploaded ? 'ring-amber-400' : 'ring-stone-300'}`} />
              {/* Upload spinner overlay */}
              {uploading && (
                <div className="absolute inset-0 rounded-full bg-stone-900/50 flex items-center justify-center">
                  <svg className="animate-spin w-7 h-7 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                  </svg>
                </div>
              )}
              {/* Hover-to-change overlay (only when not uploading) */}
              {!uploading && (
                <div className="absolute inset-0 rounded-full bg-stone-900/0 group-hover:bg-stone-900/35 transition-colors flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
                  </svg>
                </div>
              )}
            </>
          ) : (
            <div className={`w-full h-full rounded-full border-2 border-dashed flex flex-col items-center justify-center gap-1.5 transition-all ${
              hasError
                ? 'border-red-300 bg-red-50'
                : isDragging
                ? 'border-dc bg-dc/5 scale-105'
                : 'border-stone-200 bg-stone-50 group-hover:border-stone-300 group-hover:bg-stone-100'
            }`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.25} className={`w-9 h-9 transition-colors ${hasError ? 'text-red-300' : 'text-stone-300 group-hover:text-stone-400'}`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            disabled={!clickable}
            onClick={() => clickable && inputRef.current?.click()}
            className="text-sm font-semibold text-dc hover:text-dc-dark transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:underline"
          >
            {uploading ? 'Uploading…' : preview ? 'Change photo' : `Upload ${label.toLowerCase()}`}
          </button>
          <p className={`text-xs mt-0.5 ${hasError ? 'text-red-500 font-medium' : 'text-stone-400'}`}>
            {hasError
              ? photoError
              : uploading
              ? 'Saving your photo…'
              : uploaded
              ? 'Photo saved ✓'
              : <>JPEG, PNG or WebP · <span className="font-semibold text-stone-500">max 5 MB</span>{required ? ' · required' : ''}</>}
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={e => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
