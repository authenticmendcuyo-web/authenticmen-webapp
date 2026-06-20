'use client';

import { useSession } from '@/lib/data';
import { GalleryView } from '../_components/GalleryView';

export default function GalleryAdminPage() {
  const { role } = useSession();
  if (!role) return null;
  return <GalleryView role={role} />;
}
