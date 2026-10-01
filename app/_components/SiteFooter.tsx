import Image from "next/image";
import Link from "next/link";

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Who we are", href: "/#about" },
  { label: "Resource center", href: "/teachings" },
  { label: "Gallery", href: "/gallery" },
];

const GET_INVOLVED_LINKS = [
  { label: "Register", href: "/register" },
  { label: "Prayer & testimony", href: "/prayer" },
  { label: "Sign in", href: "/sign-in" },
];

// TODO: supplied by team — real social links for Authentic Men Akwa Ibom.
// Wired to "#" for now so the layout is complete without pointing anywhere false.
const SOCIAL_LINKS = [
  {
    label: "YouTube",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M21.6 7.2s-.2-1.5-.8-2.1c-.8-.8-1.7-.8-2.1-.9C15.9 4 12 4 12 4h0s-3.9 0-6.7.2c-.4 0-1.3.1-2.1.9-.6.6-.8 2.1-.8 2.1S2.2 9 2.2 10.7v1.4c0 1.8.2 3.5.2 3.5s.2 1.5.8 2.1c.8.8 1.9.8 2.4.9 1.7.2 7.4.2 7.4.2s3.9 0 6.7-.2c.4 0 1.3-.1 2.1-.9.6-.6.8-2.1.8-2.1s.2-1.8.2-3.5v-1.4c0-1.8-.2-3.5-.2-3.5ZM9.9 14.6V8.6l5.6 3-5.6 3Z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M13.5 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2C16.5 3.1 15.5 3 14.3 3c-2.5 0-4.2 1.5-4.2 4.3v2.4H7.4v3.2h2.7V21h3.4Z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.5A10 10 0 1 0 12 2Zm0 18.1a8.1 8.1 0 0 1-4.1-1.1l-.3-.2-2.9.9.9-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.4-6.1c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.2.2-.4.1-.1 0-.3 0-.4 0-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1 0-.1-.2-.2-.4-.3Z" />
      </svg>
    ),
  },
];

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#0a0f2e]">
      {/* Same grid texture used in the hero and pillars sections, so the
          page reads as one system all the way to the bottom */}
      <div
        className="absolute inset-0 opacity-[0.25] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 80% 100% at 0% 0%, black 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 100% at 0% 0%, black 20%, transparent 75%)',
        }}
      />

      {/* ── Main footer body ─────────────────────────── */}
      <div className="relative max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr] gap-x-10 gap-y-12">

        {/* Brand column — wider than the link columns, so short lists like
            "Get involved" don't leave the row looking lopsided */}
        <div>
          <Link href="/" className="flex items-center gap-3 mb-5">
            <Image src="/dclogo.png" alt="Authentic Men" width={36} height={36} className="object-contain" />
            <span className="font-serif text-lg font-bold text-white">Authentic Men</span>
          </Link>
          <p className="text-white/50 text-sm leading-relaxed max-w-xs mb-6">
            A brotherhood of men rooted in faith, building one another up in
            character, purpose, and the call of Christ. Dominion City Church,
            Akwa Ibom.
          </p>
          <div className="flex items-center gap-2.5">
            {SOCIAL_LINKS.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/50 hover:text-white hover:border-white/30 transition-colors"
              >
                {icon}
              </a>
            ))}
          </div>
        </div>

        {/* Explore column */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-5">
            Explore
          </p>
          <ul className="space-y-3">
            {EXPLORE_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link href={href} className="text-sm text-white/60 hover:text-white transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Get involved column */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-5">
            Get involved
          </p>
          <ul className="space-y-3">
            {GET_INVOLVED_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link href={href} className="text-sm text-white/60 hover:text-white transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Where we gather — same role as a "head office" block */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-5">
            Where we gather
          </p>
          <p className="text-sm font-medium text-white/80 mb-1">
            Dominion City churches across Akwa Ibom
          </p>
          <p className="text-sm text-white/50 leading-relaxed mb-5">
            8:00 AM every Sunday. Men&rsquo;s Sunday monthly.
          </p>
        
        </div>
      </div>

      {/* ── Bottom bar ───────────────────────────────── */}
      <div className="relative border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">
            {`© ${new Date().getFullYear()} Authentic Men · Dominion City Church, Akwa Ibom`}
          </p>
          <p className="text-xs text-white/35 font-mono">Iron sharpens iron.</p>
        </div>
      </div>

    </footer>
  );
}
