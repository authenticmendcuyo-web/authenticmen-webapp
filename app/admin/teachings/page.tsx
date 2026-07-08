'use client';

import { useSession } from '@/lib/data';
import { TeachingsView } from '../_components/TeachingsView';

export default function TeachingsAdminPage() {
  const { role } = useSession();
  if (!role) return null;
  return <TeachingsView role={role} />;
}
