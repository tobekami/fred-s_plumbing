"use client";

import { useRef, useState } from "react";
import { useReveal } from "@/src/lib/useReveal";

const REVIEWS = [
  {
    text: "Fred showed up within the hour for an emergency burst pipe. Fixed it fast, explained everything clearly, and left the space cleaner than he found it. Truly outstanding service.",
    initials: "SL",
    name: "Sarah L.",
    date: "March 2025 · Google"
  },
  {
    text: "We've used Fred's Plumbing three times now — bathroom remodel, water heater replacement, and a stubborn clog. Every time, fair pricing and zero hassle. They're our go-to for life.",
    initials: "MT",
    name: "Marcus T.",
    date: "January 2025 · Yelp"
  },
  {
    text: "Professional, punctual, and honest. Fred gave me a quote over the phone that matched the final bill exactly. No surprise charges, no upselling. Rare to find this kind of integrity.",
    initials: "JK",
    name: "Janet K.",
    date: "February 2025 · Google"
  },
  {
    text: "Had a slab leak that two other plumbers couldn't diagnose. Fred found it in 20 minutes, gave me a clear repair plan, and completed it on time. Saved us thousands.",
    initials: "RD",
    name: "Ryan D.",
    date: "April 2025 · Google"
  },
  {
    text: "Called at 11pm on a Sunday. Fred answered, talked me through shutting off the main valve, then came out first thing Monday. That kind of care is everything when you're in panic mode.",
    initials: "AP",
    name: "Amy P.",
    date: "December 2024 · Yelp"
  }
];

export default function Reviews() {
  const titleRef = useReveal();
  const trackRevealRef = useReveal();
  const dotsRevealRef = useReveal();

  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    if (!trackRef.current) return;
    const scrollLeft = trackRef.current.scrollLeft;
    // Assuming card width is ~360px max + 20px gap. 
    // Best way is to measure the first child if available
    const firstChild = trackRef.current.firstElementChild as HTMLElement;
    if (!firstChild) return;
    
    const cardWidth = firstChild.offsetWidth + 20; // 20px is the gap
    const idx = Math.round(scrollLeft / cardWidth);
    setActiveIndex(idx);
  };

  const scrollTo = (index: number) => {
    if (!trackRef.current) return;
    const targetElement = trackRef.current.children[index] as HTMLElement;
    targetElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  };

  return (
    <section className="bg-blue-mid px-10 py-20 overflow-hidden" id="reviews">
      <div ref={titleRef} className="reveal">
        <div className="text-[11px] tracking-[0.18em] uppercase text-blue-lt mb-2.5 font-medium">
          What customers say
        </div>
        <div className="font-bebas text-[clamp(40px,6vw,72px)] leading-[0.95] mb-12">
          5-Star Reviews
        </div>
      </div>
      
      <div ref={trackRevealRef} className="overflow-hidden -mx-10 px-10 reveal" style={{ transitionDelay: '0.1s' }}>
        <div 
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-none" 
          id="reviewsTrack"
          ref={trackRef}
          onScroll={handleScroll}
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {REVIEWS.map((review, i) => (
            <div key={i} className="flex-none basis-[clamp(260px,36vw,360px)] bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[18px] p-7 snap-start flex flex-col gap-4 transition-colors duration-200 hover:border-blue/40 group">
              <div className="text-blue-lt text-[16px] tracking-[2px]">★★★★★</div>
              <p className="text-[15px] leading-[1.65] text-brand-white/80 flex-1 text-pretty">
                "{review.text}"
              </p>
              <div className="flex items-center gap-3 mt-1">
                <div className="w-[38px] h-[38px] rounded-full bg-[oklch(0.30_0.10_235)] flex items-center justify-center text-[14px] font-medium text-white shrink-0">
                  {review.initials}
                </div>
                <div>
                  <div className="text-[14px] font-medium">{review.name}</div>
                  <div className="text-[12px] text-brand-white/40">{review.date}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div ref={dotsRevealRef} className="flex gap-2.5 mt-8 reveal" style={{ transitionDelay: '0.2s' }}>
        {REVIEWS.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            className={`w-2 h-2 rounded-full p-0 border-none cursor-pointer transition-all duration-200 ${
              i === activeIndex ? 'bg-blue-lt scale-[1.3]' : 'bg-brand-white/20'
            }`}
            aria-label={`Go to review ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
