import { whatsappLink } from "@/lib/site";
import { HeroChat } from "./HeroChat";

export function Hero() {
  return (
    <section id="home" className="dot-grid bg-cream pb-28 pt-28 sm:pt-36">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-[2.1rem] font-bold leading-tight tracking-tight text-ink sm:text-5xl">
            <span className="inline-block bg-yellow px-2 sm:px-3">Ngobrol aja dulu,</span>
            <br />
            <span className="mt-2 inline-block bg-blue px-2 text-[1.45rem] text-white sm:px-3 sm:text-[2.1rem]">
              Bisnismu naik level abis itu
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-ink-soft">
            Ceritain bisnismu apa adanya. Kami yang cari cara menyelesaikannya dengan
            website, aplikasi dan automasi.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="rounded-lg bg-blue px-6 py-3 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(21,101,216,0.8)] transition hover:-translate-y-0.5"
            >
              Yuk ngobrol
            </a>
            <a
              href="#cara-kerja"
              className="rounded-lg border-2 border-ink bg-white px-6 py-2.5 text-sm font-medium text-ink transition hover:-translate-y-0.5"
            >
              Lihat cara kerjanya
            </a>
          </div>

          <p className="mt-6 text-xs text-ink-soft">Dipercaya 10+ bisnis dan instansi</p>
        </div>

        <HeroChat />
      </div>
    </section>
  );
}
