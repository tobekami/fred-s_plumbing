import Image from "next/image";
import Pill from "@/components/ui/Pill";

export default function Hero() {
  return (
    <section className="px-4 pt-4 pb-0 md:px-6 md:pt-6" id="home">
      {/* Full-bleed rounded image card — beehome style */}
      <div className="relative w-full rounded-[2rem] md:rounded-[2.5rem] overflow-hidden"
           style={{ height: "clamp(420px, 60vw, 720px)" }}>
        <Image
          src="/images/hero.png"
          alt="Professional plumber at work"
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
        {/* Gradient: lighter at top, heavier at bottom for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[oklch(0.13_0.045_245/0.2)] to-[oklch(0.13_0.045_245/0.78)]" />

        {/* Text + CTA — bottom-left, beehome editorial positioning */}
        <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12 flex flex-col items-start gap-6 max-w-[600px]">
          <p className="text-[clamp(18px,2.5vw,26px)] leading-[1.4] text-white/90 text-pretty font-medium drop-shadow-md">
            Expert plumbing services keeping your home flowing — fast, reliable, and done right.
          </p>
          <Pill href="#contact">Book a visit</Pill>
        </div>
      </div>
    </section>
  );
}
