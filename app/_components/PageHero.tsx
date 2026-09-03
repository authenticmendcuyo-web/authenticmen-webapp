import Image from 'next/image';
import Link from 'next/link';
import Reveal from './Reveal';

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  cta,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  image: string;
  imageAlt: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div className="relative overflow-hidden bg-[#0a0f2e]">
      <div className="absolute inset-0">
        <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-[#0a0f2e]/45" />
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(10,15,46,0.92) 0%, rgba(10,15,46,0.6) 35%, rgba(10,15,46,0.15) 60%, transparent 78%)',
          }}
        />
        <div className="absolute inset-0 sm:hidden bg-gradient-to-t from-[#0a0f2e] via-[#0a0f2e]/70 to-[#0a0f2e]/40" />
      </div>

      <Reveal className="relative max-w-6xl mx-auto px-6 py-16 sm:py-20 md:py-24">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold mb-4">
          {eyebrow}
        </p>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-white leading-tight max-w-xl text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-white/60 mt-4 max-w-md text-[15px] leading-relaxed">
            {subtitle}
          </p>
        )}
        {cta && (
          <Link
            href={cta.href}
            className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-stone-950 font-semibold px-6 py-3.5 rounded-full text-sm transition-colors mt-8"
          >
            {cta.label}
          </Link>
        )}
      </Reveal>
    </div>
  );
}
