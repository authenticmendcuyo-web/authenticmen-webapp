'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { ImagePlus, Trash2 } from 'lucide-react';
import { dataLayer, type Role, type GalleryPhoto } from '@/lib/data';

export function GalleryView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    setPhotos(await dataLayer.listGalleryPhotos());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadProgress({ done: 0, total: files.length });
    for (const file of files) {
      await dataLayer.uploadGalleryPhoto(file);
      setUploadProgress((p) => (p ? { done: p.done + 1, total: p.total } : p));
    }
    setUploading(false);
    setUploadProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    await load();
  }

  async function handleDelete(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    await dataLayer.deleteGalleryPhoto(id);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {photos.length} photo{photos.length !== 1 ? 's' : ''} &middot; shown on the landing page and /gallery
        </p>
        {canWrite && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              <ImagePlus className="w-4 h-4" />
              {uploading
                ? `Uploading ${uploadProgress?.done ?? 0}/${uploadProgress?.total ?? 0}…`
                : 'Upload photos'}
            </button>
          </>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : photos.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No photos yet.</p>
          {canWrite && <p className="text-xs mt-1">Upload some to show them on the public gallery.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {photos.map((p) => (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-stone-100">
              <Image
                src={p.url}
                alt={p.alt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover"
              />
              {canWrite && (
                <button
                  onClick={() => handleDelete(p.id)}
                  aria-label="Delete photo"
                  className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-stone-950/60 text-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
