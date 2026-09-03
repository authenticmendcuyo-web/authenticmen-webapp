'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Role, type Project, type ProjectStatus } from '@/lib/data';
import { Pill, FieldRow, inputCls } from './shared';
import { ImageUploadField } from './ImageUploadField';
import { fmtDate, PROJECT_STATUS_CFG } from '../_lib';

const STATUS_OPTIONS: ProjectStatus[] = ['planning', 'in_progress', 'completed'];

export function ProjectsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Project | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('planning');
  const [targetDate, setTargetDate] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setProjects(await dataLayer.listProjects());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setName(''); setDescription(''); setStatus('planning'); setTargetDate(''); setImageUrl(null);
    setShowForm(true);
  }

  function openEdit(p: Project) {
    setEditing(p);
    setName(p.name); setDescription(p.description); setStatus(p.status);
    setTargetDate(p.target_date ?? ''); setImageUrl(p.image_url);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    setSaving(true);
    const input = {
      name: name.trim(),
      description: description.trim(),
      status,
      target_date: targetDate || null,
      image_url: imageUrl,
    };
    if (editing) {
      await dataLayer.updateProject(editing.id, input);
    } else {
      await dataLayer.createProject(input);
    }
    setSaving(false);
    setShowForm(false);
    await load();
  }

  async function handleDelete(id: string) {
    await dataLayer.deleteProject(id);
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {projects.length} project{projects.length !== 1 ? 's' : ''} &middot; shown on the public landing page
        </p>
        {canWrite && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            New project
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No projects yet.</p>
          {canWrite && <p className="text-xs mt-1">Add one to show it on the landing page.</p>}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
              {p.image_url && (
                <div className="relative w-full h-32 bg-stone-100">
                  <Image src={p.image_url} alt={p.name} fill className="object-cover" />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <Pill className={PROJECT_STATUS_CFG[p.status].pill}>{PROJECT_STATUS_CFG[p.status].label}</Pill>
                  <Link href={`/projects/${p.id}`} target="_blank" className="text-xs text-stone-400 hover:text-gold-dark transition-colors">
                    View page
                  </Link>
                </div>
                <p className="font-semibold text-stone-900 text-sm leading-snug mb-1">{p.name}</p>
                <p className="text-xs text-stone-400 leading-relaxed mb-4 line-clamp-3">{p.description}</p>
                {p.target_date && (
                  <p className="text-xs text-stone-400 mb-3">Target: {fmtDate(p.target_date)}</p>
                )}
                {canWrite && (
                  <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                    <button onClick={() => openEdit(p)} className="text-xs font-medium text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="text-xs font-medium text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">{editing ? 'Edit project' : 'New project'}</h3>
              <p className="text-sm text-stone-400 mt-0.5">Shown publicly under &ldquo;Ongoing projects&rdquo;</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldRow label="Project name" required>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} autoFocus />
              </FieldRow>
              <FieldRow label="Description" required>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} className={inputCls} />
              </FieldRow>
              <div className="grid grid-cols-2 gap-3">
                <FieldRow label="Status">
                  <select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)} className={inputCls}>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{PROJECT_STATUS_CFG[s].label}</option>
                    ))}
                  </select>
                </FieldRow>
                <FieldRow label="Target date (optional)">
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={inputCls} />
                </FieldRow>
              </div>
              <FieldRow label="Cover image (optional)">
                <ImageUploadField value={imageUrl} onChange={setImageUrl} />
              </FieldRow>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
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
