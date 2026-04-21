"use client";

import { useEffect, useState } from "react";
import Pill from "@/components/ui/Pill";

/**
 * Main navigation bar component.
 * Tracks window scroll position to highlight the active section pill.
 */
export default function NavBar() {
  const [activeSection, setActiveSection] = useState(-1);
  const sectionIds = ['home', 'services', 'reviews', 'gallery', 'contact'];

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY + 140;
      let active = 0;
      
      sectionIds.forEach((id, i) => {
        const sec = document.getElementById(id);
        if (sec && y >= sec.offsetTop) active = i;
      });
      
      setActiveSection(active - 1);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 py-[18px] pointer-events-none *:pointer-events-auto">
      <div className="flex gap-[5px] items-center">
        <span className="w-[14px] h-[14px] rounded-full bg-brand-white block"></span>
        <span className="w-[14px] h-[14px] rounded-full bg-blue-lt block"></span>
      </div>
      <div className="flex gap-1.5 md:gap-2">
        {sectionIds.slice(1).map((id, index) => (
          <Pill
            key={id}
            href={`#${id}`}
            className={id === 'services' || id === 'gallery' ? 'hidden md:inline-flex' : ''}
            style={{ borderColor: activeSection === index ? 'var(--color-blue-lt)' : '' }}
          >
            {id.charAt(0).toUpperCase() + id.slice(1)}
          </Pill>
        ))}
      </div>
    </nav>
  );
}
