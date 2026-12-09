/** "JPG · 10 MB", "MP4 · 820 KB" for an attached file. */
export function describeFile(name: string, bytes: number) {
  const ext = name.includes(".") ? name.split(".").pop()!.toUpperCase() : "";
  const size = bytes >= 1024 * 1024 ? `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return [ext, size].filter(Boolean).join(" · ");
}
