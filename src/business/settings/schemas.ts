import { z } from "zod";
import { REQUIRED } from "../cars/form/schema";

/** Rules of the Settings forms. Messages are English source strings for t(). */
export const TIN_LENGTH = 10;
export const MAX_ATTACHMENT_MB = 10;
export const MAX_ATTACHMENTS = 5;
export const ACCEPTED_MEDIA = ["image/jpeg", "image/png", "video/mp4"] as const;
/** For the file picker: .jpg and .jpeg are both image/jpeg. */
export const ACCEPT_ATTRIBUTE = ".jpg,.jpeg,.png,.mp4";
export const MIN_SUPPORT_DETAIL = 10;

export const profileSchema = z.object({
  companyName: z.string().trim().max(100, "Use at most 100 characters."),
  tin: z
    .string()
    .trim()
    .refine((v) => v === "" || new RegExp(`^\\d{${TIN_LENGTH}}$`).test(v), "The TIN has 10 digits."),
  email: z.string().trim().min(1, REQUIRED).pipe(z.email("Enter a valid email address.")),
});
export type ProfileValues = z.input<typeof profileSchema>;

export const feedbackSchema = z.object({
  rating: z.number({ error: "Choose a rating." }).int().min(1, "Choose a rating.").max(5),
  comment: z.string().trim().max(1000, "Use at most 1000 characters."),
});
export type FeedbackValues = z.input<typeof feedbackSchema>;

export const supportSchema = z.object({
  type: z.string().refine((v) => v === "support" || v === "bug", REQUIRED),
  detail: z.string().trim().min(1, REQUIRED).min(MIN_SUPPORT_DETAIL, "Tell us a little more (at least 10 characters)."),
});
export type SupportValues = z.input<typeof supportSchema>;

/** Why a file can't be attached, or null when it can. */
export function attachmentProblem(file: Pick<File, "type" | "size">): string | null {
  if (!(ACCEPTED_MEDIA as readonly string[]).includes(file.type)) return "Use a JPG, PNG, JPEG or MP4 file.";
  if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) return "The file is larger than 10 MB.";
  return null;
}
