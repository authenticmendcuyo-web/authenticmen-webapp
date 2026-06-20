'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import { dataLayer } from '@/lib/data';

export function ImageUploadField({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await dataLayer.uploadImage(file);
    onChange(url);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {value ? (
        <div className="relative w-full h-32 rounded-lg overflow-hidden bg-stone-100">
          <Image src={value} alt="Cover" fill className="object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove cover image"
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-stone-950/60 text-white flex items-center justify-center cursor-pointer hover:bg-red-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full h-24 rounded-lg border border-dashed border-stone-200 flex flex-col items-center justify-center gap-1.5 text-stone-400 hover:border-stone-300 hover:text-stone-500 transition-colors cursor-pointer disabled:opacity-60"
        >
          <ImagePlus className="w-5 h-5" />
          <span className="text-xs font-medium">{uploading ? 'Uploading…' : 'Add cover image'}</span>
        </button>
      )}
    </div>
  );
}
