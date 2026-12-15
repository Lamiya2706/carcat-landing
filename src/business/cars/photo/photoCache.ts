/**
 * Car photos kept in the browser's Cache Storage, so a photo fetched once shows straight away on later
 * page loads (React Query's own cache lives only as long as the page). Every call is a quiet no-op where
 * Cache Storage is missing (old browsers, tests).
 */
const CACHE = "ccb-car-photos-v1";
const keyFor = (id: string) => `/__ccb/car-photo/${encodeURIComponent(id)}`;

const open = () => (typeof caches === "undefined" ? Promise.resolve(null) : caches.open(CACHE).catch(() => null));

export async function readCachedPhoto(id: string): Promise<Blob | null> {
  const cache = await open();
  const hit = await cache?.match(keyFor(id)).catch(() => undefined);
  return hit ? hit.blob() : null;
}

/** Stores the photo, or forgets it when the car has none (`null`). */
export async function rememberPhoto(id: string, blob: Blob | null) {
  const cache = await open();
  if (!cache) return;
  await (blob ? cache.put(keyFor(id), new Response(blob, { headers: { "Content-Type": blob.type } })) : cache.delete(keyFor(id))).catch(() => undefined);
}

/** On sign-out: the next person on this browser shouldn't see these photos. */
export function forgetAllPhotos() {
  if (typeof caches !== "undefined") void caches.delete(CACHE).catch(() => undefined);
}
