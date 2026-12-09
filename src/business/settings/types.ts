/** The company profile shown on Settings › Profile. */
export type Profile = {
  companyName: string;
  /** Taxpayer identification number (VÖEN), 10 digits; empty until entered. */
  tin: string;
  /** Sign-in number; it cannot be changed here. */
  phone: string;
  email: string;
  avatarUrl?: string;
  /** Identity verified: the badge shows on the photo and the Verify banner goes away. */
  verified: boolean;
};

export type ProfileChanges = Pick<Profile, "companyName" | "tin" | "email"> & { avatar?: File };

export type SaveProfileResult = { ok: true; profile: Profile } | { ok: false; error: string; field?: "companyName" | "tin" | "email" };

/** 1 = needs improvement … 5 = excellent. */
export type Rating = 1 | 2 | 3 | 4 | 5;
export type Feedback = { rating: Rating; comment: string };

export type SupportRequestType = "support" | "bug";
/** A file already uploaded for a support request. */
export type Attachment = { id: string; name: string; size: number; type: string; previewUrl?: string };
export type SupportRequest = { type: SupportRequestType; detail: string; attachmentIds: string[] };

/** Everything Settings needs from the backend. Swap the implementation in settingsService.ts. */
export interface SettingsService {
  getProfile(): Promise<Profile>;
  updateProfile(changes: ProfileChanges): Promise<SaveProfileResult>;
  deleteAccount(): Promise<void>;
  sendFeedback(feedback: Feedback): Promise<void>;
  /** Uploads one file, reporting progress from 0 to 1. */
  uploadAttachment(file: File, onProgress: (fraction: number) => void): Promise<Attachment>;
  sendSupportRequest(request: SupportRequest): Promise<{ ticketId: string }>;
}
