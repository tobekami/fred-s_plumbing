"use client";

import Pill from "@/components/ui/Pill";
import { useReveal } from "@/src/lib/useReveal";

/**
 * Footer component with links and contact info.
 */
export default function Footer() {
  const ref1 = useReveal<HTMLDivElement>();
  const ref2 = useReveal<HTMLDivElement>();

  return (
    <footer className="bg-navy border-t border-brand-white/10 px-6 py-7 flex flex-col items-center gap-4 relative z-10 pb-10">
      <div ref={ref1} className="flex items-center gap-6 reveal">
        <div className="flex gap-[5px] items-center">
          <span className="w-[14px] h-[14px] rounded-full bg-brand-white block"></span>
          <span className="w-[14px] h-[14px] rounded-full bg-blue-lt block"></span>
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          <Pill href="#services" variant="dark">Services</Pill>
          <Pill href="#about" variant="dark">About</Pill>
          <Pill href="#" variant="dark">Emergency</Pill>
          <Pill href="#" variant="dark">Reviews</Pill>
          <Pill href="#" variant="dark">Privacy</Pill>
        </div>
      </div>

      <div ref={ref2} className="flex flex-wrap gap-2 justify-center reveal" style={{ transitionDelay: '0.1s' }}>
        <Pill href="tel:5550001234" variant="dark" className="!text-[13px]">📞 (555) 000-1234</Pill>
        <Pill href="mailto:fred@fredsplumbing.com" variant="dark" className="!text-[13px]">✉ fred@fredsplumbing.com</Pill>
      </div>

      <div className="w-full flex justify-between items-center text-[12px] text-brand-white/35 tracking-[0.02em] pt-2 border-t border-brand-white/10 mt-4">
        <span>Licensed &amp; insured · Serving the metro area since 1998</span>
        <span>Contact</span>
      </div>
    </footer>
  );
}
