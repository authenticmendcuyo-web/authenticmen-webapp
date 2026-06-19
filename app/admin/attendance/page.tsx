'use client';

import { useSession } from '@/lib/data';
import { AttendanceView } from '../_components/AttendanceView';

export default function AttendancePage() {
  const { role } = useSession();
  if (!role) return null;
  return <AttendanceView role={role} />;
}
