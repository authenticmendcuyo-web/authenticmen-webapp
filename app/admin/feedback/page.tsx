'use client';

import { useSession } from '@/lib/data';
import { FeedbackView } from '../_components/FeedbackView';

export default function FeedbackPage() {
  const { role } = useSession();
  if (!role) return null;
  return <FeedbackView role={role} />;
}
