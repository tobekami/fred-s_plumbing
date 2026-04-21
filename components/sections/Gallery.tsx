"use client";

import Image from "next/image";
import { useReveal } from "@/src/lib/useReveal";

const GALLERY_ITEMS = [
  { src: "/images/gallery-bathroom.png",  label: "Full Bathroom Remodel", spanClass: "md:row-span-2 lg:row-span-2" },
  { src: "/images/gallery-heater.png",    label: "Water Heater Install",   spanClass: "" },
  { src: "/images/gallery-pipes.png",     label: "Pipe Re-routing",        spanClass: "" },
  { src: "/images/gallery-sink.png",      label: "Kitchen Sink Install",   spanClass: "" },
  { src: "/images/gallery-slab-v4.png",   label: "Slab Leak Repair",       spanClass: "md:col-span-2 lg:col-span-2" },
];

export default function Gallery() {
  const headerRef = useReveal();
  const gridRef = useReveal();

  return (
    <section className="bg-navy px-4 py-14 md:px-6 md:py-20" id="gallery">

      {/* Section header */}
      <div ref={headerRef} className="reveal px-2 mb-10">
        <div className="text-[11px] tracking-[0.18em] uppercase text-blue-lt mb-2 font-medium">
          Our work
        </div>
        <div className="font-bebas text-[clamp(40px,6vw,72px)] leading-[0.95]">
          Recent Projects
        </div>
      </div>

      {/* Masonry-style grid — beehome card sizing */}
      <div
        ref={gridRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-[260px] gap-3 md:gap-4 reveal"
        style={{ transitionDelay: "0.1s" }}
      >
        {GALLERY_ITEMS.map((item, i) => (
          <div
            key={i}
            className={`relative rounded-[1.75rem] md:rounded-[2rem] overflow-hidden cursor-pointer group ${item.spanClass}`}
          >
            {/* Image with zoom on hover */}
            <div className="relative w-full h-full overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.04]">
              <Image
                src={item.src}
                alt={item.label}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>

            {/* Always-visible gradient + label at bottom-left — beehome style */}
            <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.13_0.045_245/0.8)] via-[oklch(0.13_0.045_245/0.25)] to-transparent" />
            <div className="absolute bottom-5 left-5 md:bottom-6 md:left-6">
              <span className="text-[12px] tracking-[0.08em] uppercase text-white/80 font-dm font-medium">
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
