"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/site-settings-types";
import { DEFAULT_SETTINGS } from "@/lib/site-settings-types";

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettings;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={initialSettings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettingsContext(): SiteSettings {
  return useContext(SiteSettingsContext);
}
