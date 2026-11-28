export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <defs>
        <linearGradient id="lg1" x1="4" y1="4" x2="44" y2="44">
          <stop stopColor="#8b5cf6" />
          <stop offset="0.55" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <filter id="lglow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d="M24 3.5 42 14v20L24 44.5 6 34V14L24 3.5Z" fill="rgba(13,20,40,0.9)" stroke="url(#lg1)" strokeWidth="2.2" filter="url(#lglow)" />
      <path d="M17.5 14v16.5H29" stroke="url(#lg1)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="30.5" cy="17.5" r="3" fill="#22d3ee" />
      <path d="M30.5 17.5 24 24" stroke="#22d3ee" strokeOpacity=".6" strokeWidth="1.4" strokeDasharray="2 2" />
    </svg>
  );
}

export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="text-xl font-extrabold tracking-tight text-white">
        Luau<span className="grad-text">Lab</span>
      </span>
    </span>
  );
}
