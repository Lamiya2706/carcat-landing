/**
 * Whether a fetched file is a picture the browser can open. Right after a photo is asked for, the backend
 * can answer 200 with a file that is not (yet) a whole image; such an answer counts as "no photo yet".
 */
export async function isReadableImage(blob: Blob): Promise<boolean> {
  if (blob.size === 0 || (blob.type && !blob.type.startsWith("image/"))) return false;
  // without a decoder (tests), trust the type
  if (typeof createImageBitmap !== "function") return true;
  try {
    const bitmap = await createImageBitmap(blob);
    bitmap.close();
    return true;
  } catch {
    return false;
  }
}
