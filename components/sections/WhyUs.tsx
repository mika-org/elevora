import { Highlight, SectionTitle } from "@/components/shared/Highlight";
import {
  DEFAULT_LANDING_CONTENT,
  getColorMeta,
  type WhyUsContent,
} from "@/lib/landing-content";
import { cn } from "@/lib/utils";

export function WhyUs({ data = DEFAULT_LANDING_CONTENT.whyUs }: { data?: WhyUsContent }) {
  return (
    <section id="kenapa" className="sheet bg-cream pb-28 pt-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle>
          Kenapa <Highlight tone="coral">Elevore</Highlight>
        </SectionTitle>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {data.items.map((r, i) => {
            const colorMeta = getColorMeta(r.color);
            return (
              <div
                key={`${i}-${r.title}`}
                className={cn(
                  "rounded-2xl p-6 shadow-[0_12px_28px_-18px_rgba(27,31,58,0.5)] transition-transform hover:-translate-y-1",
                  colorMeta.bg,
                  colorMeta.text
                )}
              >
                <h3 className="text-base font-bold">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-90">{r.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
