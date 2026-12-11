const TECH = [
  'TypeScript',
  'React',
  'Next.js',
  'React Native',
  'Node.js',
  'PostgreSQL',
  'Supabase',
  'Tailwind CSS',
  'Framer Motion',
  'REST APIs',
  'Vercel',
  'Git',
  'Python',
  'MySQL',
];

export default function TechMarquee() {
  const loop = [...TECH, ...TECH, ...TECH];

  return (
    <div className="relative z-10 overflow-hidden border-y border-mist/20 bg-panel">
      <div className="flex animate-marquee items-center gap-0 py-3">
        {loop.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="inline-flex items-center gap-6 px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-mist/80"
          >
            {item}
            <span className="text-pulse/70" aria-hidden>
              ◆
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
