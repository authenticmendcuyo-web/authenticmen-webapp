'use client';

import { useSession } from '@/lib/data';
import { FellowshipEventsView } from '../_components/FellowshipEventsView';

export default function EventsPage() {
  const { role } = useSession();
  if (!role) return null;
  return <FellowshipEventsView role={role} />;
}
