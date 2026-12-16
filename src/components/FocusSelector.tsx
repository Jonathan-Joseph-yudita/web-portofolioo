"use client";

import { useEffect, useState } from "react";
import { skillGroups } from "@/data/cv";

export function FocusSelector() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPointerOver, setIsPointerOver] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [timerReset, setTimerReset] = useState(0);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(preference.matches);

    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      isPointerOver ||
      isFocusWithin ||
      skillGroups.length < 2
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % skillGroups.length);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isFocusWithin, isPointerOver, prefersReducedMotion, timerReset]);

  function selectArea(index: number) {
    setActiveIndex(index);
    setTimerReset((value) => value + 1);
  }

  return (
    <div
      className="w-full max-w-sm md:justify-self-end"
      onMouseEnter={() => setIsPointerOver(true)}
      onMouseLeave={() => setIsPointerOver(false)}
      onFocusCapture={() => setIsFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocusWithin(false);
        }
      }}
    >
      <div role="group" aria-label="Select a focus area" className="relative mt-2">
        {skillGroups.map((group, index) => {
          const isActive = index === activeIndex;

          return (
            <button
              key={group.group}
              type="button"
              aria-pressed={isActive}
              onClick={() => selectArea(index)}
              className="flex h-8 w-full items-center justify-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]"
            >
              <span className="relative inline-flex items-center">
                <span
                  aria-hidden="true"
                  className={`absolute -left-5 top-1/2 h-[2px] w-4 -translate-y-1/2 bg-[var(--accent)] transition-[opacity,scale] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive ? "scale-100 opacity-100" : "scale-75 opacity-0"
                  }`}
                />
                <span
                  className={`whitespace-nowrap text-[11px] uppercase tracking-[0.12em] opacity-65 transition-[color,opacity,translate] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:transition-none ${
                    isActive
                      ? "translate-y-0 font-semibold text-[var(--text-primary)] opacity-100"
                      : "translate-y-2 font-normal text-[var(--text-muted)]"
                  }`}
                >
                  {group.group}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div aria-hidden="true" className="mx-auto mt-4 grid w-[52%] grid-cols-3 gap-1">
        {skillGroups.map((group, index) => (
          <span
            key={group.group}
            className={`h-[2px] transition-colors duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              index === activeIndex
                ? "bg-[var(--accent)]"
                : "bg-[var(--border-subtle)]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
