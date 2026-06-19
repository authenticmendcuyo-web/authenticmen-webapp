'use client';

import { useSession } from '@/lib/data';
import { AdminsView } from '../_components/AdminsView';
import { ShieldCheck } from 'lucide-react';

export default function TeamPage() {
  const { role } = useSession();

  if (role !== 'super_admin') {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-4">
          <ShieldCheck className="w-5 h-5 text-stone-400" />
        </div>
        <p className="text-sm font-medium text-stone-600">Restricted</p>
        <p className="text-xs text-stone-400 mt-1 max-w-xs">
          Only super admins can view and manage the admin team.
        </p>
      </div>
    );
  }

  return <AdminsView currentRole={role} />;
}