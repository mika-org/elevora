import { Highlight, SectionTitle } from "@/components/shared/Highlight";
import {
  DEFAULT_LANDING_CONTENT,
  getColorMeta,
  type TestimonialsContent,
} from "@/lib/landing-content";

export function Testimonials({
  data = DEFAULT_LANDING_CONTENT.testimonials,
}: {
  data?: TestimonialsContent;
}) {
  return (
    <section id="testimoni" className="sheet bg-peach pb-28 pt-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle>
          Kata <Highlight tone="teal">mereka</Highlight>
        </SectionTitle>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {data.items.map((t, i) => {
            const colorMeta = getColorMeta(t.color);
            return (
              <figure
                key={`${i}-${t.by}`}
                className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_12px_28px_-18px_rgba(27,31,58,0.4)]"
              >
                <span
                  aria-hidden
                  className={`font-serif text-5xl font-black leading-none ${colorMeta.mark}`}
                >
                  &ldquo;
                </span>
                <blockquote className="mt-3 text-[15px] font-semibold leading-relaxed text-ink">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 text-xs text-ink-soft">{t.by}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
