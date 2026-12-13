"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import {
  DEFAULT_LANDING_CONTENT,
  type BrandingContent,
} from "@/lib/landing-content";

interface BrandingContextValue {
  branding: BrandingContent;
  setBranding: React.Dispatch<React.SetStateAction<BrandingContent>>;
}

const BrandingContext = React.createContext<BrandingContextValue>({
  branding: DEFAULT_LANDING_CONTENT.branding,
  setBranding: () => {},
});

export function useBranding() {
  return React.useContext(BrandingContext);
}

export function Providers({
  children,
  initialBranding = DEFAULT_LANDING_CONTENT.branding,
}: {
  children: React.ReactNode;
  initialBranding?: BrandingContent;
}) {
  const [branding, setBranding] = React.useState<BrandingContent>(initialBranding);

  const value = React.useMemo(() => ({ branding, setBranding }), [branding]);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      forcedTheme="light"
      disableTransitionOnChange
    >
      <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>
    </NextThemesProvider>
  );
}
