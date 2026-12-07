"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ChatStep =
  | { from: "kamu" | "elevore"; text: string }
  | { typing: true; from: "kamu" | "elevore" };

// Mirrors the "Hero Chat" component states in Figma.
const SCRIPT: ChatStep[] = [
  { typing: true, from: "kamu" },
  { from: "kamu", text: "Halo, pesanan tokoku numpuk di WA terus" },
  { typing: true, from: "elevore" },
  { from: "elevore", text: "Ceritain aja dulu. Sehari biasanya berapa pesanan?" },
  { typing: true, from: "kamu" },
  { from: "kamu", text: "Sekitar 50, stok juga sering selisih" },
  { typing: true, from: "elevore" },
  { from: "elevore", text: "Okeyy kami punya ide, mau lihat gambarannya?" },
];

export function HeroChat() {
  const [step, setStep] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const done = step >= SCRIPT.length;
    const current = SCRIPT[step - 1];
    const delay = done ? 3200 : current && "typing" in current ? 1100 : 1300;
    const t = setTimeout(() => setStep(done ? 1 : step + 1), delay);
    return () => clearTimeout(t);
  }, [step]);

  const visible = SCRIPT.slice(0, step).filter(
    (m, i) => !("typing" in m) || i === step - 1
  );

  // Keep the newest bubble in view: smooth-scroll to the bottom on each step.
  useEffect(() => {
    if (step <= 1) return;
    const el = scrollRef.current;
    if (!el) return;
    const id = requestAnimationFrame(() =>
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
    );
    return () => cancelAnimationFrame(id);
  }, [step]);

  return (
    <div
      ref={scrollRef}
      className="flex h-[320px] w-full flex-col justify-start gap-3 overflow-y-auto overscroll-contain scroll-smooth [contain:layout_style] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-3xl bg-white p-5 shadow-[0_20px_50px_-24px_rgba(27,31,58,0.25)] sm:h-[340px]"
      aria-label="Contoh percakapan dengan Elevore"
      role="img"
    >
      {visible.map((m, i) =>
        "typing" in m ? (
          <div
            key={`typing-${step}`}
            className={cn(
              "flex w-fit gap-1 rounded-full px-3 py-2 animate-in fade-in slide-in-from-bottom-1 duration-200",
              m.from === "kamu" ? "self-end bg-blue" : "self-start bg-yellow"
            )}
          >
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                style={{ animationDelay: `${d * 150}ms` }}
                className={cn(
                  "h-1.5 w-1.5 animate-pulse rounded-full",
                  m.from === "kamu" ? "bg-white" : "bg-ink"
                )}
              />
            ))}
          </div>
        ) : (
          <div
            key={`${i}-${m.text}`}
            className={cn(
              "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm animate-in fade-in slide-in-from-bottom-2 duration-300",
              m.from === "kamu"
                ? "self-end rounded-tr-md bg-blue text-white"
                : "self-start rounded-tl-md bg-yellow text-ink"
            )}
          >
            <span className="block text-[10px] font-semibold opacity-95">
              {m.from === "kamu" ? "Kamu" : "Elevore"}
            </span>
            {m.text}
          </div>
        )
      )}
    </div>
  );
}
