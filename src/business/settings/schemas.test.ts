import { describe, expect, it } from "vitest";
import { attachmentProblem, feedbackSchema, profileSchema, supportSchema } from "./schemas";

const first = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((r.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("profileSchema", () => {
  it("accepts an empty company name and TIN", () => {
    expect(profileSchema.safeParse({ companyName: "", tin: "", email: "a@b.az" }).success).toBe(true);
  });

  it("wants a 10-digit TIN and a valid email", () => {
    const r = profileSchema.safeParse({ companyName: "CarCat", tin: "12345", email: "nope" });
    expect(first(r)).toEqual({ tin: "The TIN has 10 digits.", email: "Enter a valid email address." });
    expect(profileSchema.safeParse({ companyName: "", tin: "1234567890", email: "x@carcat.az" }).success).toBe(true);
  });

  it("needs an email", () => {
    expect(first(profileSchema.safeParse({ companyName: "", tin: "", email: " " }))).toEqual({ email: "This field is required." });
  });
});

describe("feedbackSchema", () => {
  it("needs a rating, the comment is optional", () => {
    expect(feedbackSchema.safeParse({ rating: 0, comment: "" }).success).toBe(false);
    expect(feedbackSchema.safeParse({ rating: 4, comment: "" }).success).toBe(true);
  });
});

describe("supportSchema", () => {
  it("needs a type and a detail of at least 10 characters", () => {
    expect(first(supportSchema.safeParse({ type: "", detail: "short" }))).toEqual({
      type: "This field is required.",
      detail: "Tell us a little more (at least 10 characters).",
    });
    expect(supportSchema.safeParse({ type: "bug", detail: "The app crashes on login." }).success).toBe(true);
  });
});

describe("attachmentProblem", () => {
  it("allows JPG, PNG and MP4 up to 10 MB", () => {
    expect(attachmentProblem({ type: "image/jpeg", size: 1024 })).toBeNull();
    expect(attachmentProblem({ type: "video/mp4", size: 10 * 1024 * 1024 })).toBeNull();
    expect(attachmentProblem({ type: "application/pdf", size: 10 })).toBe("Use a JPG, PNG, JPEG or MP4 file.");
    expect(attachmentProblem({ type: "image/png", size: 11 * 1024 * 1024 })).toBe("The file is larger than 10 MB.");
  });
});
