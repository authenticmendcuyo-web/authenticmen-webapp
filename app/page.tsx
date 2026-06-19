import Image from "next/image";
import Link from "next/link";
import PhotoGallery, { type GalleryImage } from "./_components/PhotoGallery";
import Reveal from "./_components/Reveal";
import HeroSlideshow from "./_components/HeroSlideshow";

// ── Images — Authentic Men fellowship photos (local) ────────────────────────
// Hero: rotates through a few brotherhood/worship moments
const HERO_IMAGES = ["/authenticmen12.jpeg", "/authenticmen11.jpeg", "/authentic2.jpg", "/authenticmen10.jpeg"];
// About: brothers in conversation
const MISSION_IMAGE = "/authentic4.jpg";
// Gather: the fellowship assembled together
const GATHER_IMAGE = "/authentic9.jpg";
// Dominion City branding image (local)
const DC_IMAGE = "/dominion.png";

const GALLERY_IMAGES: GalleryImage[] = [
  { src: "/authentic2.jpg", alt: "Authentic Men in worship, hands raised" },
  { src: "/authenticmen10.jpeg", alt: "Brothers leading worship on stage" },
  { src: "/authentic6.jpg", alt: "A brother in prayer" },
  { src: "/authentic3.jpg", alt: "A brother seated during a service" },
  { src: "/authentic5.jpg", alt: "A brother smiling at a fellowship gathering" },
  { src: "/authenticmen7.jpg", alt: "Portrait of a brother in fellowship" },
  { src: "/authenticmen11.jpeg", alt: "Brothers gathered outdoors for fellowship" },
  { src: "/authenticmen12.jpeg", alt: "Brothers in fellowship activities outdoors" },
];

const pillars = [
  {
    title: "Faith",
    body: "Every man in Authentic Men is rooted in the Word of God. We grow together in scripture, prayer, and a walk with Christ that shapes how we lead — at home, at work, and in the community.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v9m0 0 3-3m-3 3-3-3M3 17.25V21h4.5l9-9-4.5-4.5-9 9Z" />
      </svg>
    ),
  },
  {
    title: "Brotherhood",
    body: "No man walks alone here. We hold each other accountable in the real things — marriage, finances, purpose, temptation. We bear burdens, celebrate victories, and show up for one another as brothers in Christ.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
      </svg>
    ),
  },
  {
    title: "Purpose",
    body: "Authentic Men exist to make a mark — in our families, our workplaces, our city. We are not passive observers of life. We are men on mission, called to lead with conviction and serve with humility.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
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

const expectations = [
  {
    title: "You will be known",
    body: "Leadership knows your name, your story, and where you are in life. You are not anonymous here.",
  },
  {
    title: "You will be challenged",
    body: "We don't settle for comfortable Christianity. Expect honest conversations about faith, character, and the call on your life.",
  },
  {
    title: "You will be supported",
    body: "In moments of loss, difficulty, or transition, your brothers show up. That is the covenant of this fellowship.",
  },
  {
    title: "You will be deployed",
    body: "We believe every man carries a gift the church and community need. We will help you find yours and use it.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased">

      {/* ── Nav ─────────────────────────────────────────────────── */}
      <header className="absolute top-0 left-0 right-0 z-20 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/dclogo.png" alt="Dominion City" width={36} height={36} className="object-contain" />
            <div className="leading-none">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40 mb-0.5">
                Dominion City Uyo
              </p>
              <span className="text-sm font-serif font-bold text-white">Authentic Men</span>
            </div>
          </div>
          <Link
            href="/register"
            className="hidden sm:inline-flex cursor-pointer items-center gap-2 text-xs font-semibold bg-dc hover:bg-dc-dark text-white px-4 py-2.5 rounded-lg transition-colors"
          >
            Join the register
          </Link>
        </div>
      </header>

      <main className="flex-1">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
          <HeroSlideshow
            images={HERO_IMAGES}
            alt="Authentic Men in worship and fellowship together at Dominion City Church Uyo"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/70 via-stone-950/50 to-stone-950/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/30 via-transparent to-stone-950/30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_50%_45%,rgba(12,10,9,0.55),transparent_70%)]" />
          <div className="absolute top-0 left-0 w-96 h-96 bg-dc/10 blur-3xl rounded-full pointer-events-none" />

          <div className="relative z-10 text-center px-6 max-w-4xl mx-auto w-full">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-white/30" />
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-stone-300 drop-shadow-[0_1px_6px_rgba(0,0,0,0.7)]">
                Men&rsquo;s Fellowship &middot; Dominion City Church Uyo
              </p>
              <span className="w-8 h-px bg-white/30" />
            </div>

            {/* Display type — reduced from 18vw, tighter */}
            <h1 className="font-serif font-bold text-white leading-[0.92] tracking-tight mb-5 drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
              <span className="block text-[clamp(3rem,10vw,7.5rem)]">Authentic</span>
              <span className="block text-[clamp(3rem,10vw,7.5rem)]">Men</span>
            </h1>

            {/* Subheading — vision */}
            <p className="text-white/90 text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8 drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
              A brotherhood of men rooted in faith, building one another up in
              character, purpose, and the call of Christ on our lives.
            </p>

            {/* Scripture */}
            <p className="text-base text-white/70 italic mb-3 max-w-sm mx-auto leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]">
              &ldquo;Iron sharpens iron, and one man sharpens another.&rdquo;
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-12">
              Proverbs 27:17
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-dc hover:bg-dc-dark text-white font-semibold px-8 py-4 rounded-lg text-sm transition-colors focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2"
              >
                Join Authentic Men
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                </svg>
              </Link>
              <a
                href="#about"
                className="w-full sm:w-auto inline-flex items-center justify-center border border-white/20 hover:border-white/40 text-white/80 hover:text-white font-medium px-8 py-4 rounded-lg text-sm transition-colors"
              >
                Learn more
              </a>
            </div>
          </div>

          {/* Scroll line */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 animate-bounce">
            <div className="w-px h-10 bg-gradient-to-b from-white/40 to-transparent mx-auto" />
          </div>
        </section>

        {/* ── About ────────────────────────────────────────────── */}
        <section id="about" className="px-6 py-24 md:py-32 max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <Reveal>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-4">
                Who we are
              </p>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-stone-900 leading-[1.1] mb-6">
                Forged in faith.<br />Built for<br />brotherhood.
              </h2>
              <p className="text-stone-500 leading-relaxed mb-4 text-[15px]">
                Authentic Men is the men&rsquo;s fellowship of Dominion City Church Uyo — a community
                of men committed to growing in faith, building genuine relationships, and living with
                integrity in every area of life.
              </p>
              <p className="text-stone-500 leading-relaxed mb-4 text-[15px]">
                We are not a programme. We are a family. Men from across Uyo and Akwa Ibom State —
                different professions, different seasons of life — united by the same call to follow
                Christ and sharpen one another in the process.
              </p>

              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-dc hover:bg-dc-dark text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors"
              >
                Add your name to the register
              </Link>
            </Reveal>

            {/* Image with offset border */}
            <Reveal delay={150} className="relative">
              <div className="absolute -top-4 -right-4 w-full h-full border border-stone-200 rounded-2xl pointer-events-none" />
              <div className="relative h-80 md:h-[480px] rounded-2xl overflow-hidden">
                <Image src={MISSION_IMAGE} alt="Brothers in fellowship discussion" fill className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-stone-900/30 to-transparent" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Pillars — dark band ────────────────────────────── */}
        <section className="bg-stone-950 px-6 py-24">
          <div className="max-w-5xl mx-auto">
            <Reveal className="text-center mb-16">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mb-3">
                What we stand for
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
                Three pillars of<br />brotherhood
              </h2>
            </Reveal>
            <div className="grid md:grid-cols-3 gap-5">
              {pillars.map((p, i) => (
                <Reveal key={p.title} delay={i * 100} className="relative group">
                  <div className="absolute top-0 left-6 w-8 h-px bg-dc/60 group-hover:w-14 transition-all duration-300" />
                  <div className="bg-white/[0.03] border border-white/[0.06] hover:border-white/10 rounded-2xl p-7 transition-colors h-full">
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20">0{i + 1}</span>
                      <div className="w-9 h-9 rounded-xl bg-dc/10 border border-dc/20 flex items-center justify-center text-dc-light">
                        {p.icon}
                      </div>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-white mb-3">{p.title}</h3>
                    <p className="text-white/40 text-sm leading-relaxed">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── What to expect ────────────────────────────────── */}
        <section className="px-6 py-24 max-w-6xl mx-auto">
          <Reveal className="text-center mb-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
              What to expect
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
              When you join Authentic Men
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {expectations.map(({ title, body }, i) => (
              <Reveal key={title} delay={i * 100} className="bg-white border border-stone-100 rounded-2xl p-6 hover:border-stone-200 hover:shadow-sm transition-all">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-stone-300 mb-4">0{i + 1}</span>
                <h3 className="text-base font-serif font-bold text-stone-900 mb-2 leading-snug">{title}</h3>
                <p className="text-stone-400 text-sm leading-relaxed">{body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Photo Gallery ──────────────────────────────────── */}
        <section className="px-6 py-24 max-w-6xl mx-auto">
          <Reveal className="text-center mb-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
              Moments together
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
              Photo gallery
            </h2>
            <p className="text-stone-400 mt-4 max-w-md mx-auto text-[15px]">
              A look at Authentic Men in worship, fellowship, and life together.
            </p>
          </Reveal>
          <Reveal delay={150}>
            <PhotoGallery images={GALLERY_IMAGES} />
          </Reveal>
        </section>

        {/* ── Gather — full-bleed image section ─────────────── */}
        <section className="relative overflow-hidden">
          <div className="relative h-auto min-h-150 md:h-150">
            <Image
              src={GATHER_IMAGE}
              alt="Authentic Men gathered together in fellowship"
              fill
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/60 to-stone-950/20" />
          </div>
          {/* Content overlaid on image */}
          <div className="absolute inset-0 flex items-center">
            <div className="px-6 py-16 md:py-0 max-w-6xl mx-auto w-full">
              <Reveal className="max-w-lg">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-4">
                  When we meet
                </p>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-white leading-[1.1] mb-8">
                  Come and gather<br />with your brothers.
                </h2>
                <div className="space-y-5 mb-10">
                  {meetingDetails.map(({ label, sub, icon }) => (
                    <div key={label} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 text-white/70">
                        {icon}
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">{label}</p>
                        <p className="text-white/70 text-sm mt-0.5">{sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mb-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 bg-dc hover:bg-dc-dark text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors"
                  >
                    Join the register
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Testimonials ─────────────────────────────────────── */}
        {/* <section className="bg-stone-950 px-6 py-24">
          <div className="max-w-5xl mx-auto">
            <Reveal className="text-center mb-16">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mb-3">
                In their words
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
                What brothers are saying
              </h2>
            </Reveal>
            <div className="grid md:grid-cols-3 gap-5">
              {testimonials.map((t, i) => (
                <Reveal
                  key={i}
                  delay={i * 100}
                  className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-7 h-full flex flex-col"
                >
                  <p className="text-white/60 text-sm leading-relaxed italic flex-1">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-5 pt-5 border-t border-white/[0.06]">
                    <p className="text-white text-sm font-semibold">{t.name}</p>
                    <p className="text-white/30 text-xs mt-0.5">{t.since}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section> */}

        {/* ── FAQ ──────────────────────────────────────────────── */}
        <section className="px-6 py-24 max-w-3xl mx-auto">
          <Reveal className="text-center mb-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
              Got questions?
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
              Frequently asked questions
            </h2>
          </Reveal>
          <div className="space-y-3">
            {faqs.map(({ q, a }, i) => (
              <Reveal key={q} delay={i * 80}>
                <details className="group bg-white border border-stone-100 rounded-2xl px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-serif font-bold text-stone-900 text-base">
                    {q}
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-4 h-4 text-stone-400 shrink-0 motion-safe:transition-transform motion-safe:duration-300 group-open:rotate-180"
                    >
                      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
                    </svg>
                  </summary>
                  <p className="text-stone-500 text-[15px] leading-relaxed mt-4">{a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Register CTA — with DC branding image ─────────── */}
        {/* <section className="px-6 py-24 bg-white border-t border-stone-100">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <Reveal>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-5">
                Be counted
              </p>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-stone-900 mb-5 leading-tight">
                Ready to stand<br />with your brothers?
              </h2>
              <p className="text-stone-400 mb-8 text-[15px] leading-relaxed max-w-sm">
                Join the official Authentic Men register. It takes less than two minutes — scan the
                QR code at the event or tap below. Your leaders are waiting to walk this journey
                with you.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 bg-dc hover:bg-dc-dark text-white font-semibold px-8 py-4 rounded-lg text-sm transition-colors focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2"
                >
                  Join Authentic Men
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                  </svg>
                </Link>
              </div>
              <p className="text-xs text-stone-400 mt-4">
                Your information is only accessible to Authentic Men leadership.
              </p>
            </Reveal>
            <Reveal delay={150} className="relative h-72 md:h-[400px] rounded-2xl overflow-hidden bg-stone-100">
              <Image
                src={DC_IMAGE}
                alt="Dominion City — Year of the Eagle"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-contain p-8"
              />
            </Reveal>
          </div>
        </section> */}

      </main>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="bg-stone-950 border-t border-white/[0.06] px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image src="/dclogo.png" alt="Dominion City" width={28} height={28} className="object-contain opacity-50" />
            <span className="font-serif text-white/50 text-sm">Authentic Men</span>
          </div>
          <p className="text-stone-600 text-xs">
            Dominion City Church Uyo &middot; &copy; {new Date().getFullYear()}
          </p>
          <Link href="/admin" className="text-xs text-stone-700 hover:text-stone-400 transition-colors">
            Admin
          </Link>
        </div>
      </footer>

    </div>
  );
}