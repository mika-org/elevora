"use client";

import Link from "next/link";
import { useBranding } from "@/app/providers";
import type { BrandingContent } from "@/lib/landing-content";
import { cn } from "@/lib/utils";

/** Elevore mark cropped directly from /logo.png (1080x1080). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="370 198 340 372"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <image href="/logo.png" width="1080" height="1080" />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
  variant = "horizontal",
  brandingOverride,
}: {
  className?: string;
  href?: string;
  variant?: "horizontal" | "stacked";
  brandingOverride?: BrandingContent;
}) {
  const { branding: contextBranding } = useBranding();
  const activeBranding = brandingOverride ?? contextBranding;

  const logoUrl = activeBranding?.logoUrl?.trim() || "/logo.png";
  const brandName = activeBranding?.brandName?.trim() || "elevore";
  const showBrandText = Boolean(activeBranding?.showBrandText);
  const isDefaultLogo = logoUrl === "/logo.png";
  const isDefaultName = brandName.toLowerCase() === "elevore";

  return (
    <Link
      href={href}
      aria-label={`${brandName} — beranda`}
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      {isDefaultLogo ? (
        variant === "stacked" && isDefaultName ? (
          <svg
            viewBox="160 198 760 668"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label={brandName}
            className="h-20 w-auto shrink-0"
          >
            <image href="/logo.png" width="1080" height="1080" />
          </svg>
        ) : (
          <>
            <LogoMark className="h-9 w-auto shrink-0" />
            {isDefaultName ? (
              <svg
                viewBox="162 598 756 266"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="h-7 w-auto shrink-0 sm:h-8"
              >
                <image href="/logo.png" width="1080" height="1080" />
              </svg>
            ) : (
              <span className="text-xl font-semibold tracking-tight text-ink">
                {brandName}
              </span>
            )}
          </>
        )
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt={brandName}
            className={cn(
              "w-auto shrink-0 object-contain",
              variant === "stacked"
                ? "h-16 max-w-[220px]"
                : "h-9 max-w-[180px] sm:h-10 sm:max-w-[200px]"
            )}
          />
          {showBrandText && brandName && (
            <span className="text-xl font-semibold tracking-tight text-ink">
              {brandName}
            </span>
          )}
        </>
      )}
    </Link>
  );
}
