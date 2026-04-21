import Link from 'next/link';
import { ReactNode } from 'react';

interface PillProps {
  href: string;
  children: ReactNode;
  variant?: 'light' | 'dark';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Reusable pill button — beehome-inspired ghost style.
 * Thin border, minimal fill, full radius.
 */
export default function Pill({ href, children, variant = 'light', className = '', style }: PillProps) {
  const baseClasses = "inline-flex items-center gap-1.5 px-4 py-2 md:gap-2 md:px-8 md:py-3 rounded-full font-dm text-[14px] md:text-[18px] font-normal tracking-[0.01em] cursor-pointer no-underline whitespace-nowrap transition-all duration-200 hover:scale-[1.02]";

  const variants = {
    light: "border border-brand-white/60 bg-brand-white/10 text-white backdrop-blur-[14px] hover:bg-brand-white/20 hover:border-white",
    dark:  "border border-brand-white/30 bg-navy/80 text-brand-white backdrop-blur-[14px] hover:bg-blue-mid hover:border-blue-lt"
  };

  return (
    <Link href={href} className={`${baseClasses} ${variants[variant]} ${className}`} style={style}>
      {children}
    </Link>
  );
}
