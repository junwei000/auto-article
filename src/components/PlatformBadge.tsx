import type { PlatformId } from '../types/article';

interface PlatformIconProps {
  platform: PlatformId;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-5 w-5 text-[9px] rounded-[5px]',
  md: 'h-7 w-7 text-[10px] rounded-md',
  lg: 'h-8 w-8 text-[11px] rounded-lg',
};

export function PlatformIcon({ platform, size = 'md' }: PlatformIconProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (platform === 'devto') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-[#0F172A] font-bold tracking-tight text-white shadow-2xs ${sizeClass}`}
      >
        DEV
      </span>
    );
  }

  if (platform === 'medium') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-[#191919] text-white shadow-2xs ${sizeClass}`}
      >
        <svg viewBox="0 0 24 24" className="h-[62%] w-[62%] fill-current">
          <circle cx="6.5" cy="12" r="4.5" />
          <ellipse cx="14.5" cy="12" rx="2.4" ry="4.2" />
          <ellipse cx="19.5" cy="12" rx="1.05" ry="3.7" />
        </svg>
      </span>
    );
  }

  if (platform === 'substack') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-[#FF6719] text-white shadow-2xs ${sizeClass}`}
      >
        <svg viewBox="0 0 24 24" className="h-[58%] w-[58%] fill-current">
          <rect x="4" y="4" width="16" height="2.4" rx="0.6" />
          <rect x="4" y="8.2" width="16" height="2.4" rx="0.6" />
          <path d="M4 12.4h16v7.8l-8-4.5-8 4.5v-7.8Z" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#00A95F] to-[#2D8C3C] font-bold tracking-tight text-white shadow-2xs ${sizeClass}`}
    >
      <svg viewBox="0 0 24 24" className="h-[64%] w-[64%] fill-current">
        <path d="M12 4.2 5.4 19.2h2.7l1.35-3.25h5.1l1.35 3.25h2.7L12 4.2Zm-1.55 9.35L12 9.7l1.55 3.85h-3.1Z" />
      </svg>
    </span>
  );
}

export function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white shadow-xs"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path
          d="M5.5 18.5L11.2 5.5L16.9 18.5M7.8 14.2H14.6"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18.2" cy="6.4" r="2.3" fill="#FF6719" />
      </svg>
    </span>
  );
}
