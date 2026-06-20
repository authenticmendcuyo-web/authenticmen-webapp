'use client';

import { useSession } from '@/lib/data';
import { ProjectsView } from '../_components/ProjectsView';

export default function ProjectsPage() {
  const { role } = useSession();
  if (!role) return null;
  return <ProjectsView role={role} />;
}
