'use client';

import { useState, type ReactNode } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './_components/Sidebar';
import AdminNavbar from './_components/Navbar';
import { SessionProvider, useSession } from '@/lib/data';

function Shell({ children }: { children: ReactNode }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const { profile, isLoading } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !profile) {
            router.replace('/sign-in');
        }
    }, [isLoading, profile, router]);

    if (isLoading || !profile) {
        return (
            <div className="h-screen grid place-items-center bg-stone-50">
                <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-stone-50">
            <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
            <div className="flex-1 flex flex-col min-w-0">
                <AdminNavbar onOpenMenu={() => setMenuOpen(true)} />
                <main className="flex-1 overflow-y-auto p-4 lg:p-8">
                    <div className="max-w-[1200px] mx-auto w-full">{children}</div>
                </main>
            </div>
        </div>
    );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <SessionProvider>
            <Shell>{children}</Shell>
        </SessionProvider>
    );
}