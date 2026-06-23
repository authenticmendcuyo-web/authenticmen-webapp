'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type FeedbackForm } from '@/lib/data';
import Confetti from '../../_components/Confetti';

type LoadState = 'loading' | 'found' | 'not-found';
type FormState = 'idle' | 'submitting' | 'success' | 'error';

export default function FeedbackFormPage() {
  const params = useParams<{ id: string }>();

  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [form, setForm] = useState<FeedbackForm | null>(null);

  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [formState, setFormState] = useState<FormState>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    dataLayer.getFeedbackForm(params.id).then((f) => {
      setForm(f);
      setLoadState(f ? 'found' : 'not-found');
    });
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating === 0) {
      setError('Please tap a star to rate the meeting.');
      setFormState('error');
      return;
    }
    setFormState('submitting');
    setError('');
    const result = await dataLayer.submitFeedbackResponse(params.id, {
      name: name.trim() || undefined,
      rating,
      message,
    });
    if (result.ok) {
      setFormState('success');
    } else {
      setError(result.error || 'Something went wrong. Please try again.');
      setFormState('error');
    }
  }

  function formatMeetingDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  if (loadState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
      </div>
    );
  }

  if (loadState === 'not-found') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 px-6">
        <div className="text-center max-w-md">
          <h1 className="text-xl font-serif font-bold text-stone-900 mb-2">Form not found</h1>
          <p className="text-stone-400 text-sm mb-6">This feedback link is no longer active or doesn&rsquo;t exist.</p>
          <Link href="/" className="text-sm font-semibold text-dc hover:text-dc-dark transition-colors">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-dc flex items-center justify-center shadow-sm shadow-dc/20">
            <Image src="/dclogo.png" alt="Authentic Men" width={36} height={36} className="object-contain" />
          </div>
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-stone-400 leading-none mb-1">
              Dominion City Uyo
            </p>
            <p className="text-base font-bold text-stone-900 leading-none">Authentic Men</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-8">
          {formState === 'success' ? (
            <div className="text-center py-4">
              <Confetti />
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-7 h-7 text-emerald-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <h1 className="text-xl font-serif font-bold text-stone-900 mb-2">Thank you</h1>
              <p className="text-stone-400 text-sm leading-relaxed">
                Your feedback on &ldquo;{form?.title}&rdquo; has been received.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-widest text-dc mb-2">Feedback</p>
              <h1 className="text-xl font-bold text-stone-900 mb-1">{form?.title}</h1>
              {form?.meeting_date && (
                <p className="text-sm text-stone-500 mb-1">{formatMeetingDate(form.meeting_date)}</p>
              )}
              <p className="text-sm text-stone-400 mb-6">We&rsquo;d love to hear your thoughts.</p>

              {error && (
                <div className="mb-5 px-3 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                    How was the meeting? <span className="text-red-400">*</span>
                  </label>
                  <div className="flex items-center gap-1.5" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (hoverRating || rating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          disabled={formState === 'submitting'}
                          aria-label={`${star} star${star > 1 ? 's' : ''}`}
                          className="p-1 -m-1 cursor-pointer transition-transform hover:scale-110 disabled:cursor-not-allowed"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className={`w-9 h-9 transition-colors ${active ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-100'}`}
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.12 5.11a.56.56 0 0 0 .48.34l5.52.44c.51.04.72.68.33 1.02l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38c.12.5-.42.9-.86.62l-4.72-2.88a.56.56 0 0 0-.58 0l-4.72 2.88c-.44.27-.98-.12-.86-.62l1.28-5.38a.56.56 0 0 0-.18-.56l-4.2-3.6c-.39-.34-.18-.98.33-1.02l5.52-.44a.56.56 0 0 0 .48-.34l2.12-5.11Z" />
                          </svg>
                        </button>
                      );
                    })}
                    {rating > 0 && (
                      <span className="ml-2 text-sm font-semibold text-stone-500">{rating}/5</span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                    Your feedback <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={4}
                    placeholder="Share your thoughts…"
                    disabled={formState === 'submitting'}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 placeholder:text-stone-300 text-base transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/15 disabled:opacity-50 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                    Your name (optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Chukwuemeka Obi"
                    disabled={formState === 'submitting'}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-900 placeholder:text-stone-300 text-base transition-all focus:bg-white focus:border-dc focus:outline-none focus:ring-2 focus:ring-dc/15 disabled:opacity-50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={formState === 'submitting'}
                  className="w-full bg-dc cursor-pointer text-white font-semibold py-3.5 rounded-lg text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {formState === 'submitting' ? 'Submitting…' : 'Submit feedback'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
