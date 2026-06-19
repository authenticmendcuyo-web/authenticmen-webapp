'use client';

import { useParams } from 'next/navigation';
import { useSession } from '@/lib/data';
import { MemberDetailView } from '../../_components/MemberDetailView';

export default function MemberDetailPage() {
  const { role } = useSession();
  const params = useParams<{ id: string }>();
  if (!role) return null;
  return <MemberDetailView memberId={params.id} role={role} />;
}
