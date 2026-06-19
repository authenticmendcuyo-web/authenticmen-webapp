'use client';

import { useSession } from '@/lib/data';
import { MembersView } from '../_components/MembersView';

export default function DirectoryPage() {
  const { role } = useSession();
  if (!role) return null;
  return <MembersView role={role} />;
}
