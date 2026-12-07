"use client";

import { useEffect } from "react";

const GTM_ID = "GTM-NKC86WXM";
const ADSENSE_CLIENT = "ca-pub-6862688611159369";
const FALLBACK_DELAY_MS = 8000;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function DeferredScripts() {
  useEffect(() => {
    let loaded = false;

    const loadThirdParty = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      // Google Tag Manager
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        "gtm.start": Date.now(),
        event: "gtm.js",
      });
      if (!document.getElementById("gtm-script")) {
        const gtm = document.createElement("script");
        gtm.id = "gtm-script";
        gtm.async = true;
        gtm.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
        document.head.appendChild(gtm);
      }

      // Google AdSense
      if (!document.getElementById("adsense-script")) {
        const ads = document.createElement("script");
        ads.id = "adsense-script";
        ads.async = true;
        ads.crossOrigin = "anonymous";
        ads.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
        document.head.appendChild(ads);
      }
    };

    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    const cleanup = () => {
      events.forEach((ev) => window.removeEventListener(ev, loadThirdParty));
      clearTimeout(timer);
    };

    events.forEach((ev) =>
      window.addEventListener(ev, loadThirdParty, { once: true, passive: true })
    );
    const timer = setTimeout(loadThirdParty, FALLBACK_DELAY_MS);

    return cleanup;
  }, []);

  return null;
}
