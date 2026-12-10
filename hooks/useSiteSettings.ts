"use client";

import type { SiteSettings } from "@/lib/site-settings-types";
import { useSiteSettingsContext } from "@/components/shared/SiteSettingsProvider";

export function useSiteSettings(): SiteSettings {
  return useSiteSettingsContext();
}
