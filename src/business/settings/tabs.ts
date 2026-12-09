/** The sections of Settings, in menu order. Log out is an action, not a section. */
export const SETTINGS_TABS = ["profile", "language", "feedback", "support", "privacy", "terms"] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];

const isTab = (value: string | null): value is SettingsTab => (SETTINGS_TABS as readonly (string | null)[]).includes(value);

/** ?tab=… so each section has its own address; Profile when absent or unknown. */
export const tabFromLocation = (): SettingsTab => {
  const tab = new URLSearchParams(location.search).get("tab");
  return isTab(tab) ? tab : "profile";
};

export function rememberTabInLocation(tab: SettingsTab) {
  const url = new URL(location.href);
  if (tab === "profile") url.searchParams.delete("tab");
  else url.searchParams.set("tab", tab);
  history.replaceState(history.state, "", url);
}
