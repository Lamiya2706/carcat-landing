import { createMockSettingsService } from "./mockSettingsService";
import type { SettingsService } from "./types";

/** The backend of Settings. Replace the mock with a CarCat Business API client implementing SettingsService. */
export const settingsService: SettingsService = createMockSettingsService();
