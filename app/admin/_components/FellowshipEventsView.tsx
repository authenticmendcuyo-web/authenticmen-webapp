'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Role, type FellowshipEvent } from '@/lib/data';
import { FieldRow, inputCls } from './shared';
import { ImageUploadField } from './ImageUploadField';
import { fmtDate } from '../_lib';

export function FellowshipEventsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [events, setEvents] = useState<FellowshipEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FellowshipEvent | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setEvents(await dataLayer.listFellowshipEvents());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setName(''); setDescription(''); setDate(''); setTime(''); setLocation(''); setImageUrl(null);
    setShowForm(true);
  }

  function openEdit(ev: FellowshipEvent) {
    setEditing(ev);
    setName(ev.name); setDescription(ev.description ?? ''); setDate(ev.date);
    setTime(ev.time ?? ''); setLocation(ev.location ?? ''); setImageUrl(ev.image_url);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !date) return;
    setSaving(true);
    const input = {
      name: name.trim(),
      description: description.trim() || null,
      date,
      time: time.trim() || null,
      location: location.trim() || null,
      image_url: imageUrl,
    };
    if (editing) {
      await dataLayer.updateFellowshipEvent(editing.id, input);
    } else {
      await dataLayer.createFellowshipEvent(input);
    }
    setSaving(false);
    setShowForm(false);
    await load();
  }

  async function handleDelete(id: string) {
    await dataLayer.deleteFellowshipEvent(id);
    await load();
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {events.length} event{events.length !== 1 ? 's' : ''} &middot; shown on the public landing page
        </p>
        {canWrite && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-dc text-white px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            New event
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No events yet.</p>
          {canWrite && <p className="text-xs mt-1">Add one to show it on the landing page.</p>}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => {
            const isPast = ev.date < today;
            return (
              <div key={ev.id} className={`bg-white rounded-xl border border-stone-100 overflow-hidden ${isPast ? 'opacity-60' : ''}`}>
                {ev.image_url && (
                  <div className="relative w-full h-32 bg-stone-100">
                    <Image src={ev.image_url} alt={ev.name} fill className="object-cover" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-dc">{fmtDate(ev.date)}{ev.time ? ` · ${ev.time}` : ''}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {isPast && <span className="text-[10px] uppercase tracking-wide text-stone-300">Past</span>}
                      <Link href={`/events/${ev.id}`} target="_blank" className="text-xs text-stone-400 hover:text-dc transition-colors">
                        View page
                      </Link>
                    </div>
                  </div>
                  <p className="font-semibold text-stone-900 text-sm leading-snug mb-1">{ev.name}</p>
                  {ev.location && <p className="text-xs text-stone-400 mb-1">{ev.location}</p>}
                  {ev.description && <p className="text-xs text-stone-400 leading-relaxed mb-3 line-clamp-2">{ev.description}</p>}
                  {canWrite && (
                    <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                      <button onClick={() => openEdit(ev)} className="text-xs font-medium text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(ev.id)} className="text-xs font-medium text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">{editing ? 'Edit event' : 'New event'}</h3>
              <p className="text-sm text-stone-400 mt-0.5">Shown publicly under &ldquo;Upcoming events&rdquo;</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldRow label="Event name" required>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Men's Sunday" className={inputCls} autoFocus />
              </FieldRow>
              <div className="grid grid-cols-2 gap-3">
                <FieldRow label="Date" required>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className={inputCls} />
                </FieldRow>
                <FieldRow label="Time (optional)">
                  <input type="text" value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g. 8:00 AM" className={inputCls} />
                </FieldRow>
              </div>
              <FieldRow label="Location (optional)">
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Dominion City Church Uyo" className={inputCls} />
              </FieldRow>
              <FieldRow label="Description (optional)">
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={inputCls} />
              </FieldRow>
              <FieldRow label="Cover image (optional)">
                <ImageUploadField value={imageUrl} onChange={setImageUrl} />
              </FieldRow>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-dc text-white font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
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
