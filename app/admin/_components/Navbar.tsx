'use client';

import { Menu, Search, LogOut, User, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from './Dropdown';
import { useSession } from '@/lib/data';
import type { Role } from '@/lib/data';

const routeNames: Record<string, string> = {
  '/admin/dashboard':     'Dashboard',
  '/admin/directory':     'Member directory',
  '/admin/attendance':    'Attendance',
  '/admin/team':          'Admin team',
  '/admin/contributions': 'Contributions',
  '/admin/celebrations':      'Celebrations',
  '/admin/sermons':       'Sermons',
  '/admin/nuggets':       'Weekday nuggets',
  '/admin/settings':      'Settings',
  '/admin/profile':       'Profile',
};

const roleLabels: Record<Role, string> = {
  super_admin: 'Super admin',
  coordinator: 'Coordinator',
  viewer:      'Viewer',
};

function titleFor(pathname: string): string {
  const match = Object.keys(routeNames)
    .filter(p => pathname.startsWith(p))
    .sort((a, b) => b.length - a.length)[0];
  return match ? routeNames[match] : 'Dashboard';
}

const AdminNavbar = ({ onOpenMenu }: { onOpenMenu: () => void }) => {
  const pathname  = usePathname();
  const pageTitle = titleFor(pathname);
  const { profile, role, signOut, isSigningOut, setRole } = useSession();

  const initials = [profile?.firstName, profile?.lastName]
    .filter(Boolean).map(s => s![0].toUpperCase()).join('') || '?';

  return (
    <nav className="h-16 bg-white/90 backdrop-blur-sm border-b border-stone-200/70 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">

      {/* Left — hamburger + page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMenu}
          className="lg:hidden p-2 -ml-2 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="text-lg font-serif font-bold text-stone-900">{pageTitle}</span>
      </div>

      {/* Right — search, dev role switcher, avatar menu */}
      <div className="flex items-center gap-2 lg:gap-4">

        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search the register…"
            className="pl-9 pr-4 py-2 text-sm bg-stone-50 border border-stone-200 rounded-full w-48 lg:w-64 transition-colors focus:outline-none focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold/10 text-stone-800 placeholder:text-stone-400"
          />
        </div>

        {/* Avatar + dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="focus:outline-none rounded-full focus-visible:ring-2 focus-visible:ring-gold/40">
              <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-[#0a0f2e] ring-2 ring-gold/25 flex items-center justify-center shrink-0 transition-shadow hover:ring-gold/50">
                <span className="text-gold text-[10px] lg:text-xs font-bold">{initials}</span>
              </div>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <div className="px-3 py-2.5 border-b border-stone-100">
              <p className="text-sm font-semibold text-stone-900 truncate">
                {profile ? `${profile.firstName} ${profile.lastName}` : 'Loading…'}
              </p>
              <p className="text-xs text-stone-400 truncate mt-0.5">{profile?.email ?? ''}</p>
              {role && <p className="text-[11px] font-semibold text-gold-dark mt-1">{roleLabels[role]}</p>}
            </div>

            <DropdownMenuItem className="gap-2 mt-1" onClick={() => (window.location.href = '/admin/profile')}>
              <User className="w-4 h-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="gap-2 text-red-600 mb-1"
              onClick={() => signOut()}
              disabled={isSigningOut}
            >
              <LogOut className="w-4 h-4" />
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
};

export default AdminNavbar;
