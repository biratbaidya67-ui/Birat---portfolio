import React from 'react';

interface DesignVisualProps {
  variant:
    | 'logo-grid'
    | 'creative-waves'
    | 'ad-typography'
    | 'showreel-motion'
    | 'story-cut';
  className?: string;
}

export const DesignVisual: React.FC<DesignVisualProps> = ({ variant, className = '' }) => {
  if (variant === 'logo-grid') {
    return (
      <div
        className={`relative w-full h-full bg-[#09090B] flex items-center justify-center overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="BIRAT geometric monogram construction grid">
          <defs>
            <pattern id="biratGrid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M 25 0 L 0 0 0 25" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="url(#biratGrid)" />
          <circle cx="200" cy="150" r="96" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="216" cy="118" r="38" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <circle cx="220" cy="180" r="44" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <path
            d="M150 76H212C239.6 76 259 92.2 259 116.5C259 133.1 249.2 146.1 233.4 151.4C252.6 156.4 265 171.6 265 192C265 219.2 243 234 212.5 234H150V76ZM179.5 141H210C225 141 233.5 133.3 233.5 121.1C233.5 109.1 225 101.6 210 101.6H179.5V141ZM179.5 208.5H213.5C230 208.5 239.5 201 239.5 187.6C239.5 174.1 230 166 213.5 166H179.5V208.5Z"
            fill="#FAFAFA"
          />
          <line x1="110" y1="76" x2="290" y2="76" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <line x1="110" y1="234" x2="290" y2="234" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <line x1="150" y1="45" x2="150" y2="265" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  if (variant === 'creative-waves') {
    return (
      <div
        className={`relative w-full h-full bg-[#F4F4F5] flex items-center justify-center overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="Harmonic wave vector artwork">
          <rect width="400" height="300" fill="#F4F4F5" />
          {Array.from({ length: 14 }).map((_, i) => {
            const yOffset = 52 + i * 14;
            const amp = 26 - Math.abs(i - 6.5) * 2.5;
            return (
              <path
                key={i}
                d={`M -20 ${yOffset} Q 95 ${yOffset - amp}, 200 ${yOffset} T 420 ${yOffset}`}
                fill="none"
                stroke="#09090B"
                strokeOpacity={0.18 + (i % 4) * 0.18}
                strokeWidth={i === 6 || i === 7 ? 2 : 1.15}
              />
            );
          })}
          <circle cx="200" cy="150" r="46" fill="#09090B" />
          <circle cx="200" cy="150" r="22" fill="#F4F4F5" />
        </svg>
      </div>
    );
  }

  if (variant === 'ad-typography') {
    return (
      <div
        className={`relative w-full h-full bg-[#111114] text-white p-8 flex flex-col justify-between overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between text-[11px] tracking-[0.22em] uppercase text-zinc-400">
          <span>BIRAT STUDIO</span>
          <span>EDITION 01</span>
        </div>
        <div className="my-auto">
          <p className="font-serif italic text-2xl sm:text-3xl text-zinc-300 leading-tight">
            Clarity through
          </p>
          <p className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-none mt-1">
            CRAFT.
          </p>
        </div>
        <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
          <span>Minimal Form</span>
          <span>Maximum Signal</span>
        </div>
      </div>
    );
  }

  if (variant === 'showreel-motion') {
    return (
      <div
        className={`relative w-full h-full bg-[#09090B] text-white p-8 flex flex-col justify-between overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-zinc-500">
          <span>ASCEND STUDIO</span>
          <span className="font-mono tabular-nums">24 FPS · 16:9</span>
        </div>
        <div className="my-auto flex flex-col items-center text-center">
          <div className="w-16 h-16 border border-white/20 rounded-full flex items-center justify-center mb-4">
            <div className="w-8 h-8 border border-white/50 rotate-45" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            Learn. Create. Ascend.
          </p>
        </div>
        <div className="h-1 w-full bg-zinc-800 overflow-hidden rounded-full">
          <div className="h-full w-2/5 bg-white/80" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-[#18181B] text-white p-8 flex flex-col justify-between overflow-hidden ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-zinc-500">
        <span>VISUAL ESSAY</span>
        <span className="font-mono tabular-nums">MONOCHROME CUT</span>
      </div>
      <div className="my-auto grid grid-cols-3 gap-2">
        <div className="h-20 bg-zinc-800/80 border border-white/10 rounded-lg" />
        <div className="h-20 bg-zinc-700/60 border border-white/20 rounded-lg" />
        <div className="h-20 bg-zinc-800/80 border border-white/10 rounded-lg" />
      </div>
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>Measured Rhythm</span>
        <span>Silence & Frame</span>
      </div>
    </div>
  );
};
