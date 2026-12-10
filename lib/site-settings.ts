import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { mergeSiteImages, SITE_IMAGE_KEYS, type SiteImageKey } from "@/lib/site-images";
import { SiteSettings, DEFAULT_SETTINGS, SETTING_KEYS as BASE_KEYS, ENV_OVERRIDEABLE_KEYS } from "@/lib/site-settings-types";

export type { SiteSettings };
export { DEFAULT_SETTINGS, ENV_OVERRIDEABLE_KEYS };

export const SETTING_KEYS = [...BASE_KEYS, ...SITE_IMAGE_KEYS] as const;

export function getEnvOverriddenKeys(): string[] {
  return ENV_OVERRIDEABLE_KEYS.filter((key) => process.env[`SITE_SETTING_${key.toUpperCase()}`]);
}

export function getEnvOverrides(): Record<string, string> {
  const overrides: Record<string, string> = {};
  for (const key of ENV_OVERRIDEABLE_KEYS) {
    const envValue = process.env[`SITE_SETTING_${key.toUpperCase()}`];
    if (envValue) {
      overrides[key] = envValue;
    }
  }
  return overrides;
}

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { persistSession: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            signal: init?.signal ?? AbortSignal.timeout(2500),
          }),
      },
    }
  );
}

function applyOverrides(settings: SiteSettings): SiteSettings {
  const envOverrides = getEnvOverrides();
  for (const [key, value] of Object.entries(envOverrides)) {
    if (key in settings && key !== "images") {
      (settings as unknown as Record<string, unknown>)[key] = value;
    }
  }
  return settings;
}

const fetchCachedSettingsAndImages = unstable_cache(
  async (): Promise<{ settings: SiteSettings; images: Record<SiteImageKey, string> }> => {
    try {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("site_settings")
        .select("key, value")
        .in("key", SETTING_KEYS as unknown as string[]);

      const settings: SiteSettings = { ...DEFAULT_SETTINGS };
      if (data) {
        for (const { key, value } of data) {
          if (key in settings && key !== "images" && value !== null) {
            (settings as unknown as Record<string, unknown>)[key] = value;
          }
        }
      }

      const imageData = (data || []).filter((e) => SITE_IMAGE_KEYS.includes(e.key));
      const images = mergeSiteImages(imageData.length > 0 ? imageData : undefined);
      settings.images = images;

      return { settings: applyOverrides(settings), images };
    } catch {
      const images = mergeSiteImages(undefined);
      return {
        settings: applyOverrides({ ...DEFAULT_SETTINGS, images }),
        images,
      };
    }
  },
  ["site-settings-and-images"],
  { revalidate: 300, tags: ["site-settings"] }
);

export async function getSiteSettingsAndImages() {
  return fetchCachedSettingsAndImages();
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const { settings } = await fetchCachedSettingsAndImages();
  return settings;
}

export async function getSiteImages() {
  const { images } = await fetchCachedSettingsAndImages();
  return images;
}
