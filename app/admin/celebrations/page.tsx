'use client';

import { useSession } from '@/lib/data';
import { CelebrationsView } from '../_components/CelebrationsView';

export default function CelebrationsPage() {
  const { role } = useSession();
  if (!role) return null;
  return <CelebrationsView />;
}
