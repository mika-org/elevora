"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Highlight, SectionTitle } from "@/components/shared/Highlight";
import {
  DEFAULT_LANDING_CONTENT,
  getColorMeta,
  type HowItWorksContent,
} from "@/lib/landing-content";
import { cn } from "@/lib/utils";

export function HowItWorks({
  data = DEFAULT_LANDING_CONTENT.howItWorks,
}: {
  data?: HowItWorksContent;
}) {
  const steps = data.steps.length > 0 ? data.steps : DEFAULT_LANDING_CONTENT.howItWorks.steps;
  const [active, setActive] = useState(0);
  const safeActive = Math.min(active, steps.length - 1);
  const step = steps[safeActive];
  const stepColor = getColorMeta(step.color);
  const isLast = safeActive === steps.length - 1;

  return (
    <section id="cara-kerja" className="sheet bg-mint pb-28 pt-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle>
          Cara kerjanya <Highlight tone="teal">gampang</Highlight>
        </SectionTitle>
        <p className="mt-3 text-sm text-ink-soft">{data.subtitle}</p>

        <div className="mt-10 grid gap-5 md:grid-cols-[230px_1fr] md:items-start">
          <ol className="flex gap-2 overflow-x-auto pb-2 [scrollbar-color:var(--color-blue)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-blue/60 [&::-webkit-scrollbar-track]:bg-transparent md:flex-col md:overflow-visible md:pb-0">
            {steps.map((s, i) => {
              const colorMeta = getColorMeta(s.color);
              return (
                <li key={`${i}-${s.title}`} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={i === safeActive ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors",
                      i === safeActive
                        ? "bg-ink text-white"
                        : "bg-white text-ink hover:bg-white/70"
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
                        colorMeta.bg,
                        colorMeta.text
                      )}
                    >
                      {i + 1}
                    </span>
                    {s.title}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="rounded-3xl bg-white p-6 shadow-[0_16px_40px_-24px_rgba(27,31,58,0.35)] sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={safeActive}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="text-2xl font-bold text-ink">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{step.desc}</p>
              </motion.div>
            </AnimatePresence>

            <div
              className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#ece6d6]"
              role="progressbar"
              aria-label="Progres langkah cara kerja"
              aria-valuemin={1}
              aria-valuemax={steps.length}
              aria-valuenow={safeActive + 1}
            >
              <motion.div
                className={cn("h-full rounded-full", stepColor.bg)}
                animate={{ width: `${((safeActive + 1) / steps.length) * 100}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>

            <button
              type="button"
              onClick={() => setActive(isLast ? 0 : safeActive + 1)}
              className="mt-6 rounded-lg bg-blue px-5 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5"
            >
              {isLast ? "Mulai dari awal" : "Langkah berikutnya"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-xs text-ink-soft">{data.footnote}</p>
      </div>
    </section>
  );
}
