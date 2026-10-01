'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/teachings", label: "Resource center" },
  { href: "/gallery", label: "Gallery" },
];

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group relative hidden sm:inline-flex items-center py-2 text-[15px] font-semibold text-white/70 hover:text-white transition-colors"
    >
      {label}
      <span className="absolute left-0 -bottom-0.5 h-px w-full bg-gold origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
    </Link>
  );
}

// `overlay` = true for the landing page hero — starts transparent over the hero
// image, then becomes a solid sticky bar once the page scrolls past it.
// `overlay` = false for plain content pages — always a solid sticky bar.
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(!overlay);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const solid = !overlay || scrolled || menuOpen;

  return (
    <>
      <header
        className={[
          'fixed top-0 left-0 right-0 z-30 px-6 py-4 transition-[background-color,box-shadow,border-color] duration-300',
          solid
            ? 'bg-[#0a0f2e]/95 backdrop-blur-md border-b border-white/[0.06] shadow-lg shadow-black/20'
            : 'bg-transparent border-b border-transparent',
        ].join(' ')}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/dclogo.png" alt="Dominion City" width={34} height={34} className="object-contain" />
            <div className="leading-none">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60 mb-0.5">
                Dominion City Akwaibom
              </p>
              <span className="text-xs font-serif uppercase font-bold text-white">Authentic Men</span>
            </div>
          </Link>

          <div className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.href} {...link} />
            ))}
            <Link
              href="/register"
              className="hidden sm:inline-flex cursor-pointer items-center gap-2 text-sm font-semibold bg-gold hover:bg-gold-dark text-stone-950 px-5 py-2.5 rounded-full transition-colors"
            >
              Join the register
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="sm:hidden -mr-2 p-2 rounded-lg text-white/80 hover:text-white focus-visible:outline-2 focus-visible:outline-gold cursor-pointer"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav id="mobile-menu" aria-label="Main" className="sm:hidden max-w-6xl mx-auto mt-4 pt-4 pb-2 border-t border-white/10 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="px-2 py-3 rounded-lg text-base font-semibold text-white/80 hover:text-white hover:bg-white/5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="mt-3 inline-flex items-center justify-center text-sm font-semibold bg-gold hover:bg-gold-dark text-stone-950 px-5 py-3 rounded-full transition-colors"
            >
              Join the register
            </Link>
          </nav>
        )}
      </header>

      {/* Reserves the header's flow space on non-overlay pages, since the header
          itself is always position:fixed (needed for the landing page's scroll-to-solid transition). */}
      {!overlay && <div className="h-18" aria-hidden />}
    </>
  );
}
