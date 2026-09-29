'use client';

import { useParams } from 'next/navigation';
import { useSession } from '@/lib/data';
import { SermonDetailView } from '../../_components/SermonDetailView';

export default function SermonDetailPage() {
  const { role } = useSession();
  const params = useParams<{ id: string }>();
  if (!role) return null;
  return <SermonDetailView sermonId={params.id} role={role} />;
}
