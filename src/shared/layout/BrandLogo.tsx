import React, { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const emblemSize =
    size === 'lg'
      ? 'w-[58px] h-[46px]'
      : size === 'md'
        ? 'w-[50px] h-[40px]'
        : 'w-[34px] h-[27px] sm:w-[44px] sm:h-[35px]';

  const titleSize =
    size === 'lg'
      ? 'text-[23px] tracking-[0.09em]'
      : size === 'md'
        ? 'text-[20px] tracking-[0.085em]'
        : 'text-[14.5px] sm:text-[18.5px] tracking-[0.075em] sm:tracking-[0.08em]';

  const subSize =
    size === 'lg'
      ? 'text-[9.5px] tracking-[0.28em]'
      : size === 'md'
        ? 'text-[8.5px] tracking-[0.26em]'
        : 'text-[7px] sm:text-[8px] tracking-[0.22em] sm:tracking-[0.24em]';

  const ruleWidth =
    size === 'lg' ? 'w-4' : size === 'md' ? 'w-3.5' : 'w-2.5 sm:w-3';

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0 ${className}`}>
      {!imgFailed ? (
        <img
          src="/assets/brand/decent-aviation-emblem.webp"
          alt=""
          aria-hidden="true"
          width={220}
          height={180}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${emblemSize} object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]`}
        />
      ) : (
        <svg
          viewBox="0 0 44 36"
          fill="none"
          aria-hidden="true"
          className={`${emblemSize} shrink-0`}
        >
          <circle cx="22" cy="18" r="14" fill="#162636" stroke="#C5CFD9" strokeWidth="1.5" />
          <ellipse cx="22" cy="18" rx="6.5" ry="14" stroke="#8FA1B3" strokeWidth="0.9" />
          <path d="M8 18h28M10 12h24M10 24h24" stroke="#8FA1B3" strokeWidth="0.9" />
          <path d="M2 16c6 4 12 4 19 1C14 23 7 24 2 16z" fill="#8A1E2E" />
          <path d="M12 31c6-9 16-14 29-22l-4 7-3-3-16 14-6 4z" fill="#E5CE93" />
        </svg>
      )}

      <span className="inline-flex flex-col items-center leading-none whitespace-nowrap">
        <span className={`font-display font-semibold dav-gold-text ${titleSize}`}>
          DECENT
        </span>
        <span className="mt-[3px] inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`${ruleWidth} h-px bg-gradient-to-r from-transparent to-[#DEC17E]/85`}
          />
          <span className={`font-sans font-medium text-[#D8E0E8] leading-none ${subSize}`}>
            AVIATION
          </span>
          <span
            aria-hidden="true"
            className={`${ruleWidth} h-px bg-gradient-to-l from-transparent to-[#DEC17E]/85`}
          />
        </span>
      </span>
    </span>
  );
}
