'use client';

import { useSession } from '@/lib/data';
import { NuggetsView } from '../_components/NuggetsView';

export default function NuggetsAdminPage() {
  const { role } = useSession();
  if (!role) return null;
  return <NuggetsView role={role} />;
}
