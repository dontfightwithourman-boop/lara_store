import { prisma } from "@/lib/db";
import type { StoreSettings } from "@/lib/types";

/** Store-wide values the dashboard can change; defaults match the original site. */
export const DEFAULT_SETTINGS: StoreSettings = {
  freeShippingThreshold: 12_000_000,
  shippingFee: 450_000,
  announcementFa: "",
  announcementEn: "",
  supportEmail: "",
  supportPhone: "",
  storeOpen: true,
};

const KEY = "store";

function parse(raw: string): Partial<StoreSettings> {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" ? (value as Partial<StoreSettings>) : {};
  } catch {
    return {};
  }
}

function clean(value: Partial<StoreSettings>): StoreSettings {
  const number = (input: unknown, fallback: number) =>
    typeof input === "number" && Number.isFinite(input) && input >= 0 ? Math.round(input) : fallback;

  return {
    freeShippingThreshold: number(value.freeShippingThreshold, DEFAULT_SETTINGS.freeShippingThreshold),
    shippingFee: number(value.shippingFee, DEFAULT_SETTINGS.shippingFee),
    announcementFa: typeof value.announcementFa === "string" ? value.announcementFa.slice(0, 240) : "",
    announcementEn: typeof value.announcementEn === "string" ? value.announcementEn.slice(0, 240) : "",
    supportEmail: typeof value.supportEmail === "string" ? value.supportEmail.slice(0, 120) : "",
    supportPhone: typeof value.supportPhone === "string" ? value.supportPhone.slice(0, 40) : "",
    storeOpen: value.storeOpen !== false,
  };
}

const CACHE_TTL = 15_000;
let cache: { value: StoreSettings; at: number } | null = null;

export async function getSettings(): Promise<StoreSettings> {
  if (cache && Date.now() - cache.at < CACHE_TTL) return cache.value;
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const value = row ? clean(parse(row.value)) : DEFAULT_SETTINGS;
  cache = { value, at: Date.now() };
  return value;
}

export async function saveSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getSettings();
  const next = clean({ ...current, ...patch });
  await prisma.setting.upsert({
    where: { key: KEY },
    update: { value: JSON.stringify(next) },
    create: { key: KEY, value: JSON.stringify(next) },
  });
  cache = { value: next, at: Date.now() };
  return next;
}
