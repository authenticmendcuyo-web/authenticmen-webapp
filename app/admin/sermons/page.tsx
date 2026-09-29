'use client';

import { useSession } from '@/lib/data';
import { SermonsView } from '../_components/SermonsView';

export default function SermonsAdminPage() {
  const { role } = useSession();
  if (!role) return null;
  return <SermonsView role={role} />;
}
