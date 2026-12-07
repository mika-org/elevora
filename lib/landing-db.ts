import { query } from "@/lib/db";
import {
  DEFAULT_LANDING_CONTENT,
  LANDING_SECTION_KEYS,
  type LandingContent,
  type LandingSectionKey,
} from "@/lib/landing-content";

let tableEnsured = false;

async function ensureSiteSectionsTable() {
  if (tableEnsured) return;
  await query(`
    CREATE TABLE IF NOT EXISTS site_sections (
      key VARCHAR(64) PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableEnsured = true;
}

export function isLandingSectionKey(value: string): value is LandingSectionKey {
  return (LANDING_SECTION_KEYS as string[]).includes(value);
}

export async function getLandingContent(): Promise<LandingContent> {
  try {
    await ensureSiteSectionsTable();
    const { rows } = await query<{ key: string; data: unknown }>(
      "SELECT key, data FROM site_sections"
    );

    const merged: LandingContent = {
      services: DEFAULT_LANDING_CONTENT.services,
      howItWorks: DEFAULT_LANDING_CONTENT.howItWorks,
      portfolio: DEFAULT_LANDING_CONTENT.portfolio,
      whyUs: DEFAULT_LANDING_CONTENT.whyUs,
      pricing: DEFAULT_LANDING_CONTENT.pricing,
      testimonials: DEFAULT_LANDING_CONTENT.testimonials,
      faq: DEFAULT_LANDING_CONTENT.faq,
    };

    for (const row of rows) {
      if (isLandingSectionKey(row.key) && row.data && typeof row.data === "object") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        merged[row.key] = row.data as any;
      }
    }

    return merged;
  } catch (error) {
    console.error("Failed to fetch landing content from DB, using defaults:", error);
    return DEFAULT_LANDING_CONTENT;
  }
}

export async function upsertLandingSection<K extends LandingSectionKey>(
  key: K,
  data: LandingContent[K]
): Promise<LandingContent[K]> {
  await ensureSiteSectionsTable();
  const { rows } = await query<{ data: LandingContent[K] }>(
    `INSERT INTO site_sections (key, data, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key)
     DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
     RETURNING data`,
    [key, JSON.stringify(data)]
  );
  return rows[0].data;
}
