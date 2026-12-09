import avatar from "../../assets/business/avatar.webp";
import { delay } from "../shared/delay";
import { readStored, writeStored } from "../shared/sessionStore";
import type { Profile, SettingsService } from "./types";

const STORE_KEY = "ccb-profile";

const DEMO_PROFILE: Profile = {
  companyName: "",
  tin: "",
  phone: "+994 70 549 55 89",
  email: "esalmanov949@gmail.com",
  verified: false,
};

/** TEST stand-in until the CarCat Business API is connected. Profile changes are kept for the browser tab. */
export function createMockSettingsService(): SettingsService {
  let profile: Profile = { ...DEMO_PROFILE, ...readStored<Partial<Profile>>(STORE_KEY) };
  // a chosen photo lives only for this page view: object URLs do not survive a reload
  let photoUrl: string | undefined;
  const current = (): Profile => ({ ...profile, avatarUrl: photoUrl ?? avatar });

  return {
    async getProfile() {
      await delay(200);
      return current();
    },

    async updateProfile({ avatar: photo, ...changes }) {
      await delay(500);
      if (changes.email.toLowerCase() === "taken@example.com") {
        return { ok: false, error: "This email is already used by another account.", field: "email" };
      }
      if (photo) photoUrl = URL.createObjectURL(photo);
      profile = { ...profile, ...changes };
      writeStored(STORE_KEY, { companyName: profile.companyName, tin: profile.tin, email: profile.email });
      return { ok: true, profile: current() };
    },

    async deleteAccount() {
      await delay(500);
      writeStored(STORE_KEY, null);
    },

    async sendFeedback() {
      await delay(500);
    },

    async uploadAttachment(file, onProgress) {
      const steps = 8;
      for (let i = 1; i <= steps; i++) {
        await delay(120);
        onProgress(i / steps);
      }
      const previewUrl = file.type.startsWith("image/") && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : undefined;
      return { id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: file.name, size: file.size, type: file.type, previewUrl };
    },

    async sendSupportRequest() {
      await delay(600);
      return { ticketId: `CC-${Math.floor(100000 + Math.random() * 900000)}` };
    },
  };
}
