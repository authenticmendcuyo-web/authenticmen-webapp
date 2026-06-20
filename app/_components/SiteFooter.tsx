import Image from "next/image";
import Link from "next/link";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Our pillars", href: "/#pillars" },
  { label: "When we meet", href: "/#gather" },
  { label: "Register", href: "/register" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-stone-950 border-t border-white/[0.06]">

      {/* ── Main footer body ─────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">

        {/* Brand column */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center">
              <Image
                src="/dclogo.png"
                alt="Dominion City"
                width={24}
                height={24}
                className="object-contain opacity-70"
              />
            </div>
            <div className="leading-none">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/25 mb-0.5">
                Dominion City Uyo
              </p>
              <span className="font-serif text-base font-bold text-white/70">
                Authentic Men
              </span>
            </div>
          </div>
          <p className="text-white/30 text-sm leading-relaxed max-w-xs">
            A fellowship of men committed to faith, brotherhood, and purpose —
            rooted in Dominion City Church Uyo.
          </p>
        </div>

        {/* Nav column */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 mb-5">
            Quick links
          </p>
          <ul className="space-y-3">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="text-sm text-white/40 hover:text-white/70 transition-colors"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Scripture + gathering info */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 mb-5">
            We gather
          </p>
          <div className="space-y-3 mb-8">
            <div>
              <p className="text-sm font-medium text-white/50">Men&rsquo;s Sunday</p>
              <p className="text-xs text-white/25 mt-0.5">Monthly — Dominion City Church Uyo</p>
            </div>
            <div>
              <p className="text-sm font-medium text-white/50">Brotherhood sessions</p>
              <p className="text-xs text-white/25 mt-0.5">Last Saturday of every month</p>
            </div>
          </div>

          {/* Scripture pull-quote */}
          <div className="border-l-2 border-white/[0.08] pl-4">
            <p className="text-white/25 text-xs italic leading-relaxed">
              &ldquo;Iron sharpens iron, and one man sharpens another.&rdquo;
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/15 mt-1.5">
              Proverbs 27:17
            </p>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ───────────────────────────────── */}
      <div className="border-t border-white/[0.04]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/20">
            &copy; {new Date().getFullYear()} Authentic Men &middot; Dominion City Church Uyo
          </p>
          <p className="text-xs text-white/15">
            Akwa Ibom State, Nigeria
          </p>
        </div>
      </div>

    </footer>
  );
}