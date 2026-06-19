'use client';

import { useState } from 'react';
import { useSession } from '@/lib/data';
import { MonthlyView } from '../_components/MonthlyView';
import { EventsView } from '../_components/EventsView';

type Tab = 'monthly' | 'events';

const TABS: { key: Tab; label: string; sub: string }[] = [
  { key: 'monthly', label: 'Monthly levy', sub: 'Fixed dues per member' },
  { key: 'events', label: 'Events', sub: 'Burial, wedding & other' },
];

export default function ContributionsPage() {
  const { role } = useSession();
  const [tab, setTab] = useState<Tab>('monthly');
  if (!role) return null;

  return (
    <div className="space-y-6">
      {/* Tab bar — underline style, no pill background */}
      <div className="border-b border-stone-100">
        <nav className="-mb-px flex gap-0">
          {TABS.map(({ key, label, sub }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={[
                  'group flex flex-col items-start px-5 py-3.5 border-b-2 transition-colors cursor-pointer text-left',
                  active
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-400 hover:text-stone-700 hover:border-stone-300',
                ].join(' ')}
              >
                <span className={`text-sm font-semibold leading-none mb-0.5 ${active ? 'text-stone-900' : 'text-stone-500 group-hover:text-stone-700'}`}>
                  {label}
                </span>
                <span className="text-[10px] text-stone-400 leading-none hidden sm:block">{sub}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {tab === 'monthly' && <MonthlyView role={role} />}
      {tab === 'events' && <EventsView role={role} />}
    </div>
  );
}