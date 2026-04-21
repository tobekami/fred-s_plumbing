"use client";

import Image from "next/image";
import Pill from "@/components/ui/Pill";
import { useReveal } from "@/src/lib/useReveal";

export default function ServicesGrid() {
  const ref1 = useReveal();
  const ref2 = useReveal();

  return (
    <section className="grid grid-cols-2 gap-3 px-4 py-3 md:gap-4 md:px-6" id="services">
      {/* Card 1 */}
      <div ref={ref1} className="relative rounded-[2rem] md:rounded-[2.5rem] overflow-hidden aspect-[3/4] reveal group cursor-pointer">
        <div className="relative w-full h-full overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.04]">
          <Image
            src="/images/services-repair.png"
            alt="Pipe repair service"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 45vw"
          />
        </div>
        <div className="absolute inset-0 rounded-[2rem] md:rounded-[2.5rem]"
             style={{ background: 'linear-gradient(to top, oklch(0.13 0.045 245/0.75) 0%, transparent 60%)' }} />
        <div className="absolute bottom-5 left-5 md:bottom-7 md:left-7">
          <Pill href="#services">Our services</Pill>
        </div>
      </div>

      {/* Card 2 */}
      <div ref={ref2} className="relative rounded-[2rem] md:rounded-[2.5rem] overflow-hidden aspect-[3/4] reveal group cursor-pointer" style={{ transitionDelay: '0.12s' }}>
        <div className="relative w-full h-full overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.04]">
          <Image
            src="/images/services-bathroom.png"
            alt="Bathroom installation service"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 45vw"
          />
        </div>
        <div className="absolute inset-0 rounded-[2rem] md:rounded-[2.5rem]"
             style={{ background: 'linear-gradient(to top, oklch(0.13 0.045 245/0.75) 0%, transparent 60%)' }} />
        <div className="absolute bottom-5 left-5 md:bottom-7 md:left-7">
          <Pill href="#contact">Get a free quote</Pill>
        </div>
      </div>
    </section>
  );
}

