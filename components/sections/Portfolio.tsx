"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Highlight, SectionTitle } from "@/components/shared/Highlight";
import {
  DEFAULT_LANDING_CONTENT,
  getColorMeta,
  type PortfolioContent,
} from "@/lib/landing-content";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function Portfolio({
  data = DEFAULT_LANDING_CONTENT.portfolio,
}: {
  data?: PortfolioContent;
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="portofolio" className="sheet bg-lavender pb-28 pt-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle>
          Portofolio <Highlight tone="blue">kami</Highlight>
        </SectionTitle>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{data.subtitle}</p>

        <div className="mt-10 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((c, i) => {
            const isOpen = open === i;
            const colorMeta = getColorMeta(c.color);
            const tone = `${colorMeta.bg} ${colorMeta.key === "coral" ? "text-ink" : colorMeta.text}`;
            const light = tone.includes("text-white");
            return (
              <motion.button
                key={`${i}-${c.name}`}
                type="button"
                layout
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                whileHover={{ y: -4 }}
                transition={{ layout: { duration: 0.3 } }}
                className={cn(
                  "flex min-h-[170px] flex-col rounded-2xl p-5 text-left shadow-[0_12px_28px_-16px_rgba(27,31,58,0.45)] outline-offset-4 focus-visible:outline-2 focus-visible:outline-ink",
                  tone
                )}
              >
                <motion.span
                  layout="position"
                  className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-white p-1.5 text-xs font-bold text-ink"
                  aria-hidden
                >
                  {c.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.logo}
                      alt={c.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    initials(c.name) || "EL"
                  )}
                </motion.span>
                <motion.span layout="position" className="mt-auto pt-6 text-lg font-bold">
                  {c.name}
                </motion.span>

                <AnimatePresence initial={false} mode="popLayout">
                  {isOpen ? (
                    <motion.span
                      key="detail"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-3 flex flex-col gap-2 text-sm"
                    >
                      <Pill light={light}>Masalah</Pill>
                      <span>{c.problem}</span>
                      <Pill light={light}>Solusi</Pill>
                      <span>{c.solution}</span>
                      <span className="mt-2 rounded-xl bg-white p-3 text-ink">
                        <span className="inline-block rounded-full bg-yellow px-2 py-0.5 text-[10px] font-bold uppercase">
                          Hasil
                        </span>
                        <span className="mt-1.5 block font-semibold">{c.result}</span>
                      </span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.95 }}
                      exit={{ opacity: 0 }}
                      className="mt-1 text-xs"
                    >
                      Ketuk untuk lihat masalah, solusi, dan hasilnya
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Pill({ light, children }: { light: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "w-fit rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
        light ? "bg-white/25 text-white" : "bg-white/60 text-ink"
      )}
    >
      {children}
    </span>
  );
}
