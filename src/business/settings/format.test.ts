import { describe, expect, it } from "vitest";
import { describeFile } from "./format";

describe("describeFile", () => {
  it("shows the type and a readable size", () => {
    expect(describeFile("photo.jpg", 10 * 1024 * 1024)).toBe("JPG · 10 MB");
    expect(describeFile("clip.mp4", 2.5 * 1024 * 1024)).toBe("MP4 · 2.5 MB");
    expect(describeFile("x.png", 300)).toBe("PNG · 1 KB");
    expect(describeFile("noext", 2048)).toBe("2 KB");
  });
});
