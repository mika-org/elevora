import Link from "next/link";
import { Lock } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { NAV_LINKS, SOCIAL_LINKS, whatsappLink } from "@/lib/site";

export function Footer() {
  const contacts = [
    { label: "WhatsApp", href: whatsappLink() },
    { label: "Instagram", href: SOCIAL_LINKS.instagram },
    { label: "TikTok", href: SOCIAL_LINKS.tiktok },
  ];

  return (
    <footer className="sheet bg-cream pb-10 pt-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 sm:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Logo variant="stacked" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              Bantu bisnismu naik level lewat web, aplikasi, dan otomasi.
            </p>
          </div>

          <nav aria-label="Jelajahi">
            <h3 className="text-sm font-semibold text-ink">Jelajahi</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-ink-soft">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-blue">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold text-ink">Hubungi kami</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-ink-soft">
              {contacts.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel={c.label === "WhatsApp" ? "nofollow noopener noreferrer" : "noopener noreferrer"}
                    className="hover:text-blue"
                  >
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6 text-xs text-ink-soft">
          <span>© 2026 Elevore</span>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-blue hover:text-blue"
          >
            <Lock className="h-3.5 w-3.5" />
            Login Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
