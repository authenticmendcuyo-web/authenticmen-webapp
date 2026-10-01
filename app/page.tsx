import Image from "next/image";
import Link from "next/link";
import Reveal from "./_components/Reveal";
import HeroImageFan from "./_components/HeroImageFan";
import SiteHeader from "./_components/SiteHeader";
import SiteFooter from "./_components/SiteFooter";
import OngoingProjects from "./_components/OngoingProjects";
import UpcomingEvents from "./_components/UpcomingEvents";
import PhotoGallerySection from "./_components/PhotoGallerySection";
import TeachingsPreview from "./_components/TeachingsPreview";
import RotatingPhoto from "./_components/RotatingPhoto";
import ParallaxImage from "./_components/ParallaxImage";
import TypeText from "./_components/TypeText";

// ── Images — Authentic Men fellowship photos (local) ────────────────────────
// Hero: rotates through moments from the Men's Convention — worship, the Word, brotherhood
const HERO_IMAGES = ["/authenticmen23.jpg", "/authenticmen17.jpg", "/authenticmen18.jpg", "/authenticmen19.jpg", "/authenticmen20.jpg"];
// Hero: the small STACK tile (left of the main card) cycles through this pool
const HERO_STACK_PHOTOS = [
  { src: "/authenticmen22.jpg", alt: "A brother in prayer at the Men's Convention" },
  { src: "/authenticmen21.jpg", alt: "A brother helped up after prayer at the Men's Convention" },
  { src: "/authenticmen25.jpg", alt: "Brothers kneeling in prayer at the Men's Convention" },
  { src: "/authenticmen27.jpg", alt: "A brother ministering at the Men's Convention" },
];
// About: a brother helped up in prayer, main photo
const MISSION_IMAGE = "/authenticmen21.jpg";
// About: the two smaller tiles cycle through this pool, offset from each other
// so they're never showing the same photo at once
const ABOUT_ROTATING_PHOTOS = [
  { src: "/authenticmen22.jpg", alt: "A brother in prayer at the Men's Convention" },
  { src: "/authenticmen23.jpg", alt: "Brothers laughing together at the Men's Convention" },
  { src: "/authenticmen24.jpg", alt: "Brothers celebrating on stage at the Men's Convention" },
  { src: "/authenticmen25.jpg", alt: "Brothers kneeling in prayer at the Men's Convention" },
  { src: "/authenticmen26.jpg", alt: "Brothers in fellowship at the Men's Convention" },
  { src: "/authenticmen27.jpg", alt: "A brother ministering at the Men's Convention" },
];
// Gather: the fellowship assembled together
const GATHER_IMAGE = "/authentic9.jpg";
// Dominion City branding image (local)
const DC_IMAGE = "/dominion.png";

const pillars = [
  {
    title: "Faith",
    body: "Every man in Authentic Men is rooted in the Word of God. We grow together in scripture, prayer, and a walk with Christ that shapes how we lead at home, at work, and in the community.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v9m0 0 3-3m-3 3-3-3M3 17.25V21h4.5l9-9-4.5-4.5-9 9Z" />
      </svg>
    ),
  },
  {
    title: "Purpose",
    body: "Authentic Men exist to make a mark in our families, our workplaces, our city. We are not passive observers of life. We are men on mission, called to lead with conviction and serve with humility.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
      </svg>
    ),
  },
  {
    title: "Integrity",
    body: "A man's word is his bond. We pursue the same character in private that we profess in public, becoming men whose lives match their faith at home, at work, and behind closed doors.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12c0 4.556-3.04 8.55-7.5 9.75-.98.264-2.02.264-3 0C6.04 20.55 3 16.556 3 12V6.75a2.25 2.25 0 0 1 1.5-2.121 21.36 21.36 0 0 1 15 0A2.25 2.25 0 0 1 21 6.75V12Z" />
      </svg>
    ),
  },
];

const meetingDetails = [
  {
    label: "Men's Sunday — every month",
    sub: "Our flagship gathering. Worship, the Word, and brotherhood in one room.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
      </svg>
    ),
  },
  {
    label: "Last Saturday of every month",
    sub: "Brotherhood sessions — men only. Real conversations, real accountability.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
      </svg>
    ),
  },
  {
    label: "Every Sunday service",
    sub: "8:00 AM — Dominion City Church Uyo, Akwa Ibom State.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
      </svg>
    ),
  },
];

const branches = [
  { name: "Uyo — HQ", hq: true },
  { name: "Oron Road" },
  { name: "Ikot Ekpene" },
  { name: "Eket" },
  { name: "Abak" },
  { name: "Atiku" },
  { name: "IBB" },
  { name: "Nwaniba" },
];

// TODO: supplied by team — real leader name, title, and photo.
const leaders = [
  { name: "TODO: Leader's name", title: "TODO: Title — e.g. Fellowship Coordinator" },
];

// TODO: supplied by team — real testimonials from brothers in the fellowship.
const testimonials = [
  { quote: "TODO: testimonial supplied by team.", name: "TODO: Name", since: "TODO: member since" },
  { quote: "TODO: testimonial supplied by team.", name: "TODO: Name", since: "TODO: member since" },
  { quote: "TODO: testimonial supplied by team.", name: "TODO: Name", since: "TODO: member since" },
];

const faqs = [
  {
    q: "Who can join Authentic Men?",
    a: "Every man is welcome — whatever your profession or season of life. Men from across Uyo and Akwa Ibom State are part of this fellowship.",
  },
  {
    q: "How do I join?",
    a: "Add your name to the official register — it takes less than two minutes. Scan the QR code at the event or use the “Join Authentic Men” button on this page.",
  },
  {
    q: "What happens after I register?",
    a: "You're added to the official Authentic Men register. There's nothing further to do — just come ready for our next gathering.",
  },
  {
    q: "When does the fellowship meet?",
    a: "Men's Sunday is our flagship monthly gathering, Brotherhood sessions run the last Saturday of every month, and we worship together every Sunday at 8:00 AM.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-gray-900 antialiased">

      {/* ── Nav ─────────────────────────────────────────────────── */}
      <SiteHeader overlay />

      <main className="flex-1">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative min-h-[85vh] lg:min-h-screen flex flex-col lg:flex-row lg:items-center overflow-hidden bg-[#0a0f2e]">
          {/* Faint structural grid — brand texture, matches the splash */}
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
              maskImage: 'radial-gradient(ellipse 75% 65% at 20% 40%, black 30%, transparent 85%)',
              WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 20% 40%, black 30%, transparent 85%)',
            }}
          />
          {/* Ambient brand glow */}
          <div className="absolute -top-32 -left-32 w-175 h-175 bg-dc/18 blur-[160px] rounded-full pointer-events-none" />
          <div className="absolute top-1/4 -right-24 w-125 h-125 bg-dc-light/12 blur-[140px] rounded-full pointer-events-none" />

          {/* Content — its own stacking context (z-10), so it always paints
              above the photo fan below, even where the fan's muted left
              photo deliberately runs under the text column. */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-14 lg:px-20 py-24 lg:py-32">
            <div className="max-w-lg">

              {/* Eyebrow */}
              <div className="flex items-center gap-3 mb-10">
                <span className="w-10 h-px bg-white/60" />
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
                  <TypeText text="Men’s Fellowship · Dominion City Church Akwaibom" />
                </p>
              </div>

              {/* Heading — lets the browser choose the break points */}
              <h1 className="font-serif font-bold text-white leading-[1.08] tracking-tight mb-8 text-balance max-w-[12ch] text-[clamp(2.2rem,4.6vw,4rem)]">
                Dominion City Akwa Ibom Authentic Men
              </h1>

              {/* Tagline */}
              <p className="text-white/70 text-[1rem] leading-[1.75] mb-10 max-w-md">
                A brotherhood of men rooted in faith, building one another up in
                character, purpose, and the call of Christ on our lives.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-start gap-3 mb-8">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2.5 bg-gold hover:bg-gold-dark text-stone-950 font-semibold px-7 py-4 rounded-full text-sm transition-colors focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f2e]"
                >
                  Join Authentic Men
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                  </svg>
                </Link>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 text-white/55 hover:text-white/85 font-medium text-sm transition-colors py-4"
                >
                  Learn more
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
                  </svg>
                </a>
              </div>

              {/* Schedule chip */}
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/3 pl-4 pr-5 py-2.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc-light">
                  This Sunday
                </span>
                <span className="w-px h-3 bg-white/15" />
                <span className="text-xs font-semibold text-white/70">
                  8:00 AM &middot; Dominion City Church Uyo
                </span>
              </div>
            </div>
          </div>

          {/* Photo fan — runs under the text on desktop (filmstrip); on
              mobile it's the section's full-bleed background, text overlaid
              directly on top, same "image under the text" idea either way */}
          <HeroImageFan
            images={HERO_IMAGES}
            alt="Authentic Men in worship and fellowship together at the Men's Convention"
            stackImages={HERO_STACK_PHOTOS}
          />

          {/* Contrast scrim — brand-blue-black, not neutral black. Strong
              enough behind the headline for legibility, then fades out
              quickly so the muted photo is genuinely visible underneath
              rather than fully hidden. Sits above the fan, below the text. */}
          <div
            className="hidden lg:block absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, rgba(10,15,46,0.82) 0%, rgba(10,15,46,0.42) 26%, rgba(10,15,46,0.1) 42%, transparent 52%)',
            }}
          />

          {/* Scroll indicator — bottom left. Desktop only: on mobile this
              spot is occupied by the scripture card pinned to the bottom. */}
          <div className="hidden lg:block absolute bottom-10 left-6 md:left-14 lg:left-20 z-10">
            <div className="w-px h-12 bg-linear-to-b from-white/20 to-transparent" />
          </div>
        </section>

        {/* ── About ────────────────────────────────────────────── */}
        <section id="about" className="px-6 py-24 md:py-32 max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 md:gap-20 items-center">
            <Reveal>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 leading-[1.1] mb-6">
                Built for<br />brotherhood.
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4 text-[15px]">
                Authentic Men is the men&rsquo;s fellowship of Dominion City Church, Akwa Ibom.
                What started at HQ in Uyo now gathers the same way at assemblies across the
                state, from Oron Road to Nwaniba.
              </p>
              <p className="text-gray-600 leading-relaxed mb-8 text-[15px]">
                We are not a programme. We are a family. Different professions, different
                seasons of life, one call to follow Christ and sharpen one another as we go.
              </p>

              {/* Where we gather: a precise grid, not a wrapping chip row.
                  Reads like a spec sheet, holds up cleanly at 8 assemblies. */}
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600 mb-3">
                Where we gather &middot; 8 assemblies statewide
              </p>
              <div className="grid grid-cols-2 rounded-2xl border border-stone-100 overflow-hidden bg-white mb-9">
                {branches.map((b, i) => (
                  <div
                    key={b.name}
                    className={`flex items-center justify-between gap-2 px-4 py-3 text-sm font-semibold transition-colors ${
                      i % 2 === 0 ? 'border-r border-stone-100' : ''
                    } ${i < branches.length - 2 ? 'border-b border-stone-100' : ''} ${
                      b.hq ? 'bg-dc-muted text-dc' : 'text-gray-600'
                    }`}
                  >
                    <span>{b.name}</span>
                    {b.hq && (
                      <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-dc/60">
                        HQ
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-stone-950 font-semibold px-6 py-3.5 rounded-full text-sm transition-colors"
              >
                Add your name to the register
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                </svg>
              </Link>
            </Reveal>

            {/* Bento grid — three photos, all in normal grid flow. No
                overlap, so nothing collides with whatever's baked into
                a source photo. */}
            <Reveal delay={150}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 relative h-72 md:h-80 rounded-2xl overflow-hidden shadow-xl shadow-stone-900/10 ring-1 ring-black/5 group">
                  <Image
                    src={MISSION_IMAGE}
                    alt="A brother helped up after prayer at the Men's Convention"
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-stone-900/35 to-transparent" />
                </div>

                <RotatingPhoto
                  photos={ABOUT_ROTATING_PHOTOS}
                  startIndex={0}
                  className="h-40 md:h-48 rounded-2xl overflow-hidden shadow-lg shadow-stone-900/10 ring-1 ring-black/5"
                  sizes="(min-width: 768px) 25vw, 50vw"
                />

                <RotatingPhoto
                  photos={ABOUT_ROTATING_PHOTOS}
                  startIndex={3}
                  className="h-40 md:h-48 rounded-2xl overflow-hidden shadow-lg shadow-stone-900/10 ring-1 ring-black/5"
                  sizes="(min-width: 768px) 25vw, 50vw"
                />
              </div>

              <p className="text-[11px] text-gray-600 mt-3 tracking-wide">
                Men&rsquo;s Convention, Dominion City Akwa Ibom
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── Pillars — Golden Heart Place Auditorium, dark navy wash,
              gentle scroll parallax on the photo ── */}
        <section className="relative overflow-hidden bg-[#0a0f2e] px-6 py-24 md:py-28">
          <ParallaxImage src="/golden-heart-place.jpg" alt="Golden Heart Place Auditorium, Dominion City Akwa Ibom" />
          <div className="absolute inset-0 bg-[#0a0f2e]/80" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0f2e]/40 via-[#0a0f2e]/75 to-[#0a0f2e]/95" />

          <div className="relative z-10 max-w-5xl mx-auto">
            <Reveal className="text-center mb-16">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-3">
                What we stand for
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
                Our core values
              </h2>
            </Reveal>
            <div className="grid md:grid-cols-3 gap-5">
              {pillars.map((p, i) => (
                <Reveal key={p.title} delay={i * 100} className="group h-full">
                  <div className="relative h-full rounded-3xl border border-white/15 bg-[#0a0f2e]/40 backdrop-blur-sm p-7 overflow-hidden transition-all duration-300 hover:bg-[#0a0f2e]/55 hover:border-white/25 hover:-translate-y-1.5">
                    {/* Light sweep, on hover */}
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />

                    <div className="absolute top-0 left-7 w-8 h-px bg-gold/70 group-hover:w-14 transition-all duration-300" />

                    <div className="relative flex items-center justify-between mb-6">
                      <div className="relative w-11 h-11">
                        <span className="absolute inset-0 rounded-full bg-gold/25 blur-md animate-pulse" />
                        <div className="relative w-11 h-11 rounded-full bg-[#0a0f2e]/60 border border-gold/30 flex items-center justify-center text-gold transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6">
                          {p.icon}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-white/30 transition-colors duration-300 group-hover:text-gold/70">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="relative text-xl font-serif font-bold text-white mb-3">{p.title}</h3>
                    <p className="relative text-white/70 text-sm leading-relaxed">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Ongoing projects ───────────────────────────────── */}
        <OngoingProjects />

        {/* ── Resource center ───────────────────────────────── */}
        <TeachingsPreview />

        {/* ── Prayer & testimony ────────────────────────────── */}
        <section className="relative overflow-hidden bg-[#0a0f2e] px-6 py-24">
          <div
            className="absolute inset-0 opacity-[0.25] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
              maskImage: 'radial-gradient(ellipse 70% 70% at 30% 50%, black 30%, transparent 85%)',
              WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 30% 50%, black 30%, transparent 85%)',
            }}
          />
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold/10 blur-[140px] pointer-events-none" />

          <Reveal className="relative max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-3">
                Prayer &amp; testimony
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight mb-5">
                Tell us what you&rsquo;re carrying.
              </h2>
              <p className="text-white/55 text-[15px] leading-relaxed max-w-md mb-8">
                Whether you need someone to pray with you or you&rsquo;ve seen God move, this
                reaches our pastoral team directly. Every message is read, usually within 48 hours.
              </p>
              <Link
                href="/prayer"
                className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-stone-950 font-semibold px-6 py-3.5 rounded-full text-sm transition-colors"
              >
                Share a prayer request or testimony
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>

            <div className="border-l-2 border-gold/30 pl-6 md:pl-8">
              <p className="text-white/70 italic text-lg sm:text-xl font-serif leading-relaxed">
                &ldquo;Cast all your anxiety on him, because he cares for you.&rdquo;
              </p>
              <p className="text-gold/70 text-[10px] font-bold uppercase tracking-[0.15em] mt-3">
                1 Peter 5:7
              </p>
            </div>
          </Reveal>
        </section>

        {/* ── Photo Gallery ──────────────────────────────────── */}
        <PhotoGallerySection />

        {/* ── Upcoming events ────────────────────────────────── */}
        <UpcomingEvents />

        {/* ── Stay connected — closing CTA, last section before the footer ── */}
        <section className="px-6 py-24">
          <Reveal className="relative overflow-hidden rounded-3xl bg-[#0a0f2e] max-w-6xl mx-auto">
            <div
              className="absolute inset-0 opacity-[0.25] pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
                backgroundSize: '44px 44px',
                maskImage: 'radial-gradient(ellipse 70% 70% at 25% 40%, black 30%, transparent 85%)',
                WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 25% 40%, black 30%, transparent 85%)',
              }}
            />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-dc/12 blur-[140px] pointer-events-none" />

            <div className="relative grid md:grid-cols-2 gap-12 items-center p-8 sm:p-12 md:p-16">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-3">
                  Stay connected
                </p>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight mb-5">
                  One home for the brotherhood.
                </h2>
                <p className="text-white/55 text-[15px] leading-relaxed max-w-md mb-8">
                  From the official register to the resource center, prayer requests, and the photo
                  gallery, this is where Authentic Men lives online. No app to download, just one
                  place, always open.
                </p>

                <ul className="space-y-3 mb-9">
                  {[
                    'Add your name to the official register',
                    'Catch up anytime in the resource center',
                    'Send a prayer request or share a testimony',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center">
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} className="w-2.5 h-2.5 text-gold">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m3 8.5 3 3 7-7" />
                        </svg>
                      </span>
                      <span className="text-white/75 text-sm">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-stone-950 font-semibold px-6 py-3.5 rounded-full text-sm transition-colors"
                  >
                    Join Authentic Men
                  </Link>
                </div>
              </div>

              {/* Photo, with a floating stat card in the same language as
                  the About section's bento — no fabricated app/social UI,
                  just a real moment and a real number */}
              <div className="relative h-72 sm:h-96 md:h-full md:min-h-100">
                <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
                  <Image
                    src="/authenticmen24.jpg"
                    alt="Brothers celebrating together at the Men's Convention"
                    fill
                    sizes="(min-width: 768px) 45vw, 90vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-[#0a0f2e]/15 mix-blend-multiply" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/40 via-transparent to-transparent" />
                </div>

                <div className="hidden sm:block absolute -bottom-6 -left-6 w-56 bg-white/95 backdrop-blur-md border border-stone-100 rounded-2xl p-5 shadow-xl shadow-stone-900/10 motion-safe:animate-[pulse_3.5s_ease-in-out_infinite]">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-dc" />
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-500">
                      One brotherhood
                    </p>
                  </div>
                  <p className="text-3xl font-serif font-bold text-gray-900 mb-1">8+ Chapters</p>
                  <p className="text-dc text-[10px] font-bold uppercase tracking-[0.15em]">
                    Across Akwa Ibom State
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────────── */}
      <SiteFooter />

    </div>
  );
}