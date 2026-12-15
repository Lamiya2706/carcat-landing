import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetAllPhotos, readCachedPhoto, rememberPhoto } from "./photoCache";

/** jsdom's Response can't read its Blob, so a minimal one that keeps it. */
class BlobResponse {
  constructor(private body: Blob) {}
  blob = async () => this.body;
  clone = () => this;
}

/** A Map-backed stand-in for Cache Storage. */
function fakeCaches() {
  const stores = new Map<string, Map<string, BlobResponse>>();
  return {
    open: async (name: string) => {
      const store = stores.get(name) ?? new Map<string, BlobResponse>();
      stores.set(name, store);
      return {
        match: async (key: string) => store.get(key)?.clone(),
        put: async (key: string, res: BlobResponse) => void store.set(key, res),
        delete: async (key: string) => store.delete(key),
      };
    },
    delete: async (name: string) => stores.delete(name),
  };
}

describe("photo cache", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps a photo, forgets it when the car has none, and clears on sign-out", async () => {
    vi.stubGlobal("caches", fakeCaches());
    vi.stubGlobal("Response", BlobResponse);
    expect(await readCachedPhoto("7")).toBeNull();
    await rememberPhoto("7", new Blob(["img"], { type: "image/png" }));
    expect(await (await readCachedPhoto("7"))?.text()).toBe("img");
    await rememberPhoto("7", null);
    expect(await readCachedPhoto("7")).toBeNull();
    await rememberPhoto("8", new Blob(["x"], { type: "image/png" }));
    forgetAllPhotos();
    await Promise.resolve();
    expect(await readCachedPhoto("8")).toBeNull();
  });

  it("does nothing where Cache Storage is missing", async () => {
    vi.stubGlobal("caches", undefined);
    await rememberPhoto("7", new Blob(["img"]));
    expect(await readCachedPhoto("7")).toBeNull();
  });
});
