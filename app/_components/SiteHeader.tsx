import Image from "next/image";
import Link from "next/link";

// `overlay` = true for the landing page hero (transparent, sits over a dark image).
// `overlay` = false for plain content pages (solid dark bar, e.g. /gallery).
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  return (
    <header
      className={
        overlay
          ? "absolute top-0 left-0 right-0 z-20 px-6 py-5"
          : "sticky top-0 z-20 px-6 py-5 bg-stone-950 border-b border-white/[0.06]"
      }
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/dclogo.png" alt="Dominion City" width={36} height={36} className="object-contain" />
          <div className="leading-none">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40 mb-0.5">
              Dominion City Uyo
            </p>
            <span className="text-sm font-serif font-bold text-white">Authentic Men</span>
          </div>
        </Link>
        <div className="flex items-center gap-5">
          <Link
            href="/gallery"
            className="hidden sm:inline-flex text-xs font-semibold text-white/70 hover:text-white transition-colors"
          >
            Gallery
          </Link>
          <Link
            href="/register"
            className="hidden sm:inline-flex cursor-pointer items-center gap-2 text-xs font-semibold bg-dc hover:bg-dc-dark text-white px-4 py-2.5 rounded-lg transition-colors"
          >
            Join the register
          </Link>
        </div>
      </div>
    </header>
  );
}
