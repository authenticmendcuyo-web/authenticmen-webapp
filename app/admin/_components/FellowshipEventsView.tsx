'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { dataLayer, type Role, type FellowshipEvent } from '@/lib/data';
import { FieldRow, inputCls } from './shared';
import { ImageUploadField } from './ImageUploadField';

export function FellowshipEventsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [events, setEvents] = useState<FellowshipEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FellowshipEvent | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setEvents(await dataLayer.listFellowshipEvents());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setName(''); setImageUrl(null);
    setShowForm(true);
  }

  function openEdit(ev: FellowshipEvent) {
    setEditing(ev);
    setName(ev.name); setImageUrl(ev.image_url);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setSaveError(null);
    try {
      const input = { name: name.trim(), image_url: imageUrl };
      if (editing) {
        await dataLayer.updateFellowshipEvent(editing.id, input);
      } else {
        await dataLayer.createFellowshipEvent(input);
      }
      setShowForm(false);
      await load();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await dataLayer.deleteFellowshipEvent(id);
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {events.length} event{events.length !== 1 ? 's' : ''} &middot; shown as a slideshow on the public page
        </p>
        {canWrite && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Add event
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No events yet.</p>
          {canWrite && <p className="text-xs mt-1">Add one to show it on the landing page slideshow.</p>}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
              {ev.image_url ? (
                <div className="relative w-full h-40 bg-stone-900">
                  <Image src={ev.image_url} alt={ev.name} fill className="object-contain" />
                </div>
              ) : (
                <div className="w-full h-40 bg-stone-100 flex items-center justify-center">
                  <span className="text-xs text-stone-300">No image</span>
                </div>
              )}
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <p className="font-medium text-stone-900 text-sm truncate">{ev.name}</p>
                {canWrite && (
                  <div className="flex items-center gap-3 shrink-0">
                    <button onClick={() => openEdit(ev)} className="text-xs font-medium text-stone-400 hover:text-stone-900 transition-colors cursor-pointer">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(ev.id)} className="text-xs font-medium text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">{editing ? 'Edit event' : 'Add event'}</h3>
              <p className="text-sm text-stone-400 mt-0.5">Shown in the upcoming events slideshow</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldRow label="Event name" required>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Men's Sunday"
                  className={inputCls}
                  autoFocus
                />
              </FieldRow>
              <FieldRow label="Event image">
                <ImageUploadField value={imageUrl} onChange={setImageUrl} />
              </FieldRow>
              {saveError && (
                <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3">{saveError}</p>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm disabled:opacity-60 cursor-pointer">
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
