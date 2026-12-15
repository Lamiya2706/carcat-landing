import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// The mock services wait to feel like a network; tests don't.
vi.mock("../shared/delay", () => ({ delay: () => Promise.resolve() }));

// Screens talk to the business car API in the app; tests use the in-memory stand-ins.
vi.mock("../cars/vehicleService", async () => {
  const { createMockVehicleService } = await import("../cars/mockVehicleService");
  const { mockCatalogService } = await import("../cars/mockCatalogService");
  const { createMockScheduleService } = await import("../cars/schedule/mockScheduleService");
  const vehicleService = createMockVehicleService();
  return {
    vehicleService,
    catalogService: mockCatalogService,
    scheduleService: createMockScheduleService({
      mileageOf: async (id: string) => (await vehicleService.getVehicle(id))?.mileageKm ?? 0,
      hasDemoSchedule: (id: string) => /^veh-\d{1,2}$/.test(id),
    }),
  };
});

// the profile photo lives on the backend in the app; tests keep it in memory
vi.mock("../settings/profilePhotoService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../settings/profilePhotoService")>();
  return { ...actual, profilePhotoService: actual.createMockProfilePhotoService() };
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("cc-lang", "en");
});

afterEach(() => cleanup());

// jsdom lacks these browser APIs that Chakra / Ark UI use
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) as MediaQueryList;
}
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver;
globalThis.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver;
Element.prototype.scrollTo ??= function scrollTo() {};
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
