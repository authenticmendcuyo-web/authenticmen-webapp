'use client';

import React, { useState } from 'react';
import {
  LayoutGrid, Users, HandCoins, PartyPopper, ClipboardCheck, ShieldCheck, Settings,
  ChevronDown, ChevronsLeft, ChevronsRight, X, LogOut, UserCheck, FolderKanban, CalendarDays,
  MessageSquare, Images, BookOpen, AudioLines, MessageSquareQuote,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './Dropdown';
import { useSession } from '@/lib/data';
import type { Role } from '@/lib/data';

type NavItem = {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  roles?: Role[];
};

const mainMenuItems: NavItem[] = [
  { name: 'Dashboard', icon: LayoutGrid, path: '/admin/dashboard' },
  { name: 'Members', icon: Users, path: '/admin/directory' },
  { name: 'Attendance', icon: ClipboardCheck, path: '/admin/attendance' },
  { name: 'Celebrations', icon: PartyPopper, path: '/admin/celebrations' },
  { name: 'Contributions', icon: HandCoins, path: '/admin/contributions' },
  { name: 'Projects', icon: FolderKanban, path: '/admin/projects' },
  { name: 'Events', icon: CalendarDays, path: '/admin/events' },
  { name: 'Gallery', icon: Images, path: '/admin/gallery' },
  { name: 'Teachings', icon: BookOpen, path: '/admin/teachings' },
  { name: 'Sermons', icon: AudioLines, path: '/admin/sermons' },
  { name: 'Nuggets', icon: MessageSquareQuote, path: '/admin/nuggets' },
  { name: 'Feedback', icon: MessageSquare, path: '/admin/feedback' },
];

const manageMenuItems: NavItem[] = [
  { name: 'Admin team', icon: ShieldCheck, path: '/admin/team', roles: ['super_admin'] },
];

const roleLabels: Record<Role, string> = {
  super_admin: 'Super admin',
  coordinator: 'Coordinator',
  viewer: 'Viewer',
};

function getInitials(firstName?: string, lastName?: string): string {
  const f = firstName?.charAt(0).toUpperCase() ?? '';
  const l = lastName?.charAt(0).toUpperCase() ?? '';
  return f + l || '?';
}

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const { profile, role, signOut, isSigningOut } = useSession();

  const isActive = (path: string) =>
    path === '/admin/dashboard' ? pathname === '/admin/dashboard' : pathname.startsWith(path);

  const can = (item: NavItem) =>
    !item.roles || (role != null && item.roles.includes(role));

  const initials = getInitials(profile?.firstName, profile?.lastName);
  const visibleManage = manageMenuItems.filter(can);

  // ── Nav link styles — dark sidebar variants ──────────────────
  const navLink = (active: boolean, collapsed: boolean) => [
    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150',
    collapsed ? 'justify-center' : '',
    active
      ? 'bg-white/10 text-white'
      : 'text-white/50 hover:bg-white/[0.06] hover:text-white/80',
  ].join(' ');

  const navIcon = (active: boolean) =>
    `w-[18px] h-[18px] shrink-0 transition-colors ${active ? 'text-gold' : 'text-white/40'}`;

  const navLabel = (active: boolean) =>
    `text-sm font-medium tracking-[-0.01em] ${active ? 'text-white' : 'text-white/60'}`;

  const sectionLabel = 'text-[10px] font-bold uppercase tracking-[0.15em] text-white/25 px-3 mb-2';

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={[
        'fixed inset-y-0 left-0 z-50 sm:z-0 lg:relative lg:flex',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'lg:w-[72px]' : 'lg:w-[232px]',
        'w-72 h-screen flex flex-col',
        // Same brand navy used across the whole public site
        'bg-[#0a0f2e]',
        // Subtle right border so it doesn't float disconnected from content
        'border-r border-white/[0.06]',
        'transition-[transform,width] duration-300 ease-in-out',
      ].join(' ')}>

        {/* Same faint grid texture as the hero / footer / dark sections site-wide */}
        <div
          className="absolute inset-0 opacity-[0.2] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        {/* Ambient light bleed — top left */}
        <div className="pointer-events-none absolute top-0 left-0 w-40 h-40 rounded-br-full bg-gold/[0.06] blur-2xl" />
        {/* Ambient light bleed — bottom */}
        <div className="pointer-events-none absolute bottom-0 right-0 w-32 h-32 rounded-tl-full bg-dc/[0.08] blur-2xl" />

        {/* ── Wordmark ───────────────────────────────────── */}
        <div className="relative flex items-center justify-between px-5 pt-6 pb-5">
          {!isCollapsed ? (
            <Link href="/admin" onClick={onClose} className="leading-none min-w-0">
              <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-white/30 mb-0.5">
                Dominion City Akwa Ibom
              </span>
              <span className="block font-serif text-[1.15rem] font-bold text-white leading-tight">
                Authentic Men
              </span>
            </Link>
          ) : (
            <Link href="/admin" className="mx-auto" title="Authentic Men">
              <span className="font-serif text-lg font-bold text-white">AM</span>
            </Link>
          )}

          <div className="flex items-center shrink-0">
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 text-white/40 hover:text-white/70 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            {!isCollapsed && (
              <button
                onClick={() => setIsCollapsed(true)}
                className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg hover:bg-white/[0.06] cursor-pointer transition-colors text-white/30 hover:text-white/60"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {isCollapsed && (
          <div className="hidden lg:flex justify-center px-3 pb-3">
            <button
              onClick={() => setIsCollapsed(false)}
              className="flex items-center justify-center w-7 h-7 rounded-lg hover:bg-white/[0.06] cursor-pointer transition-colors text-white/30 hover:text-white/60"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Nav ────────────────────────────────────────── */}
        <div className="relative flex-1 overflow-y-auto px-3 py-1">
          {!isCollapsed && (
            <p className={`${sectionLabel} mt-1`}>Menu</p>
          )}

          <nav className="space-y-0.5 mb-6">
            {mainMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={onClose}
                  title={isCollapsed ? item.name : ''}
                  className={navLink(active, isCollapsed)}
                >
                  <Icon className={navIcon(active)} />
                  {!isCollapsed && (
                    <span className={navLabel(active)}>{item.name}</span>
                  )}
                  {/* Active pill — thin dc-blue left accent */}
                  {active && !isCollapsed && (
                    <span className="ml-auto w-1 h-1 rounded-full bg-gold shrink-0" />
                  )}
                </Link>
              );
            })}
          </nav>

          {visibleManage.length > 0 && (
            <>
              {!isCollapsed && (
                <p className={sectionLabel}>Manage</p>
              )}
              <nav className="space-y-0.5">
                {visibleManage.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={onClose}
                      title={isCollapsed ? item.name : ''}
                      className={navLink(active, isCollapsed)}
                    >
                      <Icon className={navIcon(active)} />
                      {!isCollapsed && (
                        <span className={navLabel(active)}>{item.name}</span>
                      )}
                      {active && !isCollapsed && (
                        <span className="ml-auto w-1 h-1 rounded-full bg-gold shrink-0" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </>
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────── */}
        <div className="relative border-t border-white/[0.06]">
          {/* Settings */}
          <div className="px-3 pt-3 pb-1">
            <Link
              href="/admin/settings"
              onClick={onClose}
              title={isCollapsed ? 'Settings' : ''}
              className={navLink(isActive('/admin/settings'), isCollapsed)}
            >
              <Settings className={navIcon(isActive('/admin/settings'))} />
              {!isCollapsed && (
                <span className={navLabel(isActive('/admin/settings'))}>Settings</span>
              )}
            </Link>
          </div>

          {/* Admin card */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={[
                'w-full flex items-center gap-3 px-4 py-3.5 cursor-pointer',
                'hover:bg-white/[0.04] transition-colors focus:outline-none',
                isCollapsed ? 'justify-center' : '',
              ].join(' ')}>
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-white/10 ring-1 ring-white/10 flex items-center justify-center shrink-0">
                  <span className="text-white text-[11px] font-bold">{initials}</span>
                </div>

                {!isCollapsed && (
                  <>
                    <div className="flex-1 min-w-0 text-left">
                      <span className="block text-sm font-semibold truncate text-white/80">
                        {profile
                          ? `${profile.firstName} ${profile.lastName}`
                          : 'Loading…'
                        }
                      </span>
                      {role && (
                        <span className="block text-[10px] text-white/35 mt-0.5 truncate">
                          {roleLabels[role]}
                        </span>
                      )}
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-white/25" />
                  </>
                )}
              </button>
            </DropdownMenuTrigger>

            {/* Dropdown renders over the dark sidebar — keep it light */}
            <DropdownMenuContent
              side={isCollapsed ? 'right' : 'top'}
              align="end"
              className="w-52 rounded-2xl mb-1 bg-white border border-stone-100 shadow-xl"
            >
              <div className="px-3 py-2.5 border-b border-stone-100">
                <p className="text-sm font-semibold truncate text-stone-900">
                  {profile ? `${profile.firstName} ${profile.lastName}` : ''}
                </p>
                <p className="text-xs truncate mt-0.5 text-stone-400">
                  {profile?.email ?? ''}
                </p>
              </div>

              <DropdownMenuItem
                className="gap-2 cursor-pointer mt-1 text-stone-700"
                onClick={() => (window.location.href = '/admin/profile')}
              >
                <UserCheck className="w-4 h-4" />
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                className="gap-2 cursor-pointer text-stone-700"
                onClick={() => (window.location.href = '/admin/settings')}
              >
                <Settings className="w-4 h-4" />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="gap-2 cursor-pointer text-red-600 focus:text-red-600 mb-1"
                onClick={() => signOut()}
                disabled={isSigningOut}
              >
                <LogOut className="w-4 h-4" />
                {isSigningOut ? 'Signing out…' : 'Sign out'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
};

export default AdminSidebar;