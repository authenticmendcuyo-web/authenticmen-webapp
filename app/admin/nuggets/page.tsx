'use client';

import { Suspense } from 'react';
import { useSession } from '@/lib/data';
import { NuggetsView } from '../_components/NuggetsView';

export default function NuggetsAdminPage() {
  const { role } = useSession();
  if (!role) return null;
  // NuggetsView reads ?sermon= / ?teaching=, which needs a Suspense boundary.
  return (
    <Suspense>
      <NuggetsView role={role} />
    </Suspense>
  );
}
