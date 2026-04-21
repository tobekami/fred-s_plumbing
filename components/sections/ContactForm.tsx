"use client";

import { useState } from "react";
import { useReveal } from "@/src/lib/useReveal";

export default function ContactForm() {
  const headerRef = useReveal();
  const infoRef = useReveal();
  const formRef = useReveal<HTMLFormElement>();

  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    const form = e.target as HTMLFormElement;
    const data = new FormData(form);

    const payload = {
      firstName: data.get("firstName") as string,
      lastName:  data.get("lastName")  as string,
      phone:     data.get("phone")     as string,
      email:     data.get("email")     as string,
      service:   data.get("service")   as string,
      message:   data.get("message")   as string,
    };

    // Basic client-side guard
    if (!payload.firstName || !payload.email) {
      setErrorMsg("Please fill in your name and email.");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const json = await res.json() as { error?: string };
        throw new Error(json.error ?? "Server error");
      }

      setIsSuccess(true);
      form.reset();
      setTimeout(() => setIsSuccess(false), 6000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try calling us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-blue-mid px-10 py-20" id="contact">
      <div ref={headerRef} className="reveal">
        <div className="text-[11px] tracking-[0.18em] uppercase text-blue-lt mb-2.5 font-medium">
          Get in touch
        </div>
        <div className="font-bebas text-[clamp(40px,6vw,72px)] leading-[0.95] mb-12">
          Request a Visit
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-10 lg:gap-[60px] max-w-[900px]">
        <div ref={infoRef} className="flex flex-col gap-6 reveal" style={{ transitionDelay: "0.08s" }}>
          <p className="text-[15px] leading-[1.7] text-brand-white/70 max-w-[280px] text-pretty">
            Available 7 days a week. Emergency callouts answered within the hour.
          </p>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] tracking-[0.14em] uppercase text-blue-lt font-medium">Phone</span>
            <span className="text-[16px] text-white">(555) 000-1234</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] tracking-[0.14em] uppercase text-blue-lt font-medium">Email</span>
            <span className="text-[16px] text-white">fred@fredsplumbing.com</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] tracking-[0.14em] uppercase text-blue-lt font-medium">Hours</span>
            <span className="text-[16px] text-white">Mon–Sat 7am–8pm<br />Emergency 24/7</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] tracking-[0.14em] uppercase text-blue-lt font-medium">Service Area</span>
            <span className="text-[16px] text-white">Metro &amp; surrounding counties</span>
          </div>
        </div>

        <form ref={formRef} className="flex flex-col gap-4 reveal" style={{ transitionDelay: "0.15s" }} onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/50 font-medium">First Name</label>
              <input name="firstName" type="text" placeholder="Jane" required className="bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full placeholder:text-brand-white/25 focus:border-blue/60" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/50 font-medium">Last Name</label>
              <input name="lastName" type="text" placeholder="Smith" required className="bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full placeholder:text-brand-white/25 focus:border-blue/60" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/50 font-medium">Phone</label>
              <input name="phone" type="tel" placeholder="(555) 000-0000" className="bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full placeholder:text-brand-white/25 focus:border-blue/60" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/50 font-medium">Email</label>
              <input name="email" type="email" placeholder="jane@email.com" required className="bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full placeholder:text-brand-white/25 focus:border-blue/60" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/50 font-medium">Service Needed</label>
            <div className="relative">
              <select name="service" className="appearance-none bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[10px] pl-4 pr-10 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full focus:border-blue/60 [&>option]:bg-[oklch(0.17_0.06_243)]">
                <option value="">Select a service…</option>
                <option>Emergency repair</option>
                <option>Leak detection &amp; repair</option>
                <option>Drain cleaning</option>
                <option>Water heater</option>
                <option>Bathroom remodel</option>
                <option>Pipe replacement</option>
                <option>Other</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-brand-white/50">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/50 font-medium">Message</label>
            <textarea name="message" placeholder="Describe the issue…" className="bg-[oklch(0.17_0.06_243)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full placeholder:text-brand-white/25 focus:border-blue/60 resize-y min-h-[100px]"></textarea>
          </div>

          {/* Error state */}
          {errorMsg && (
            <div className="px-5 py-3.5 bg-[oklch(0.25_0.1_20)] border border-[oklch(0.52_0.18_20/0.4)] rounded-[10px] text-[14px] text-[oklch(0.85_0.12_20)]">
              ⚠ {errorMsg}
            </div>
          )}

          {/* Success state */}
          {isSuccess && (
            <div className="px-5 py-3.5 bg-[oklch(0.28_0.1_160)] border border-[oklch(0.52_0.18_160/0.4)] rounded-[10px] text-[14px] text-[oklch(0.85_0.12_160)]">
              ✓ Message sent! We&apos;ll be in touch within 2 hours.
            </div>
          )}

          {!isSuccess && (
            <button type="submit" disabled={isSubmitting} className="self-start px-8 py-[13px] bg-blue hover:bg-blue-lt border-none rounded-full text-white font-dm text-[15px] font-medium cursor-pointer transition-all duration-200 hover:scale-[1.03] tracking-[0.01em] disabled:opacity-50 disabled:pointer-events-none">
              {isSubmitting ? "Sending…" : "Send message →"}
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
