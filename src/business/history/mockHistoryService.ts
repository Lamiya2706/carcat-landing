import hyperLogo from "../../assets/business/center-hyper.webp";
import { addDays, todayIso } from "../shared/dates";
import { delay } from "../shared/delay";
import type { HistoryService, ServiceVisit } from "./types";

/** How long a shared QR link works (Figma: "Link expires in 05:00"). */
export const SHARE_LINK_MINUTES = 5;

const HYPER = { name: "Hyper Service", logoUrl: hyperLogo };

/** The full visit from the Figma card: package, services, products, an inspection note and a discount. */
const fullVisit = (id: string, date: string, mileageKm: number): ServiceVisit => ({
  id,
  center: HYPER,
  date,
  time: "11:30",
  mileageKm,
  package: { name: "Hyper extra", price: 129 },
  services: [
    { name: "Oil change", price: 75 },
    { name: "Tire services", price: 55 },
    { name: "Brake services", price: 65 },
  ],
  products: [
    { name: "Engine Oil 5W-30 · Castrol EDGE · 3L", price: 75 },
    { name: "Summer Tire 225/45 R17 · Michelin · 4 pcs", price: 55 },
    { name: "Front Brake Pads · Brembo · 1 set", price: 65 },
  ],
  inspection: {
    price: 55,
    note: "Front brake discs are wearing evenly. Rear tyres have about 4 mm of tread left, so plan to replace them within the next 10 000 km. No leaks found under the car.",
  },
  discount: 50,
});

const routineVisit = (id: string, date: string, mileageKm: number): ServiceVisit => ({
  id,
  center: HYPER,
  date,
  time: "11:30",
  mileageKm,
  package: { name: "Hyper standard", price: 99 },
  services: [{ name: "Oil change", price: 55 }],
  products: [],
  discount: 0,
});

type Options = {
  /** Current mileage of a car, so the demo visits sit just below it. */
  mileageOf: (vehicleId: string) => Promise<number>;
  /** Which cars get demo visits; every 4th seeded car has none, to show the empty state. */
  hasDemoHistory: (vehicleId: string) => boolean;
};

/** TEST stand-in until the CarCat Business API is connected. Visits are dated back from today. */
export function createMockHistoryService({ mileageOf, hasDemoHistory }: Options): HistoryService {
  return {
    async listVisits(vehicleId) {
      await delay(300);
      if (!hasDemoHistory(vehicleId)) return [];
      const km = await mileageOf(vehicleId);
      const today = todayIso();
      return [
        fullVisit(`${vehicleId}-v1`, addDays(today, -43), km),
        ...Array.from({ length: 5 }, (_, i) => routineVisit(`${vehicleId}-v${i + 2}`, addDays(today, -83 - i * 60), Math.max(0, km - 5_150 * (i + 1)))),
      ];
    },

    async createShareLink(vehicleId, { showPrices, format }) {
      await delay(300);
      const token = Math.random().toString(36).slice(2, 10);
      const query = new URLSearchParams({ car: vehicleId, prices: showPrices ? "1" : "0", format });
      // placeholder address: the public history page comes with the real backend
      return { url: `https://carcat.app/h/${token}?${query}`, expiresAt: new Date(Date.now() + SHARE_LINK_MINUTES * 60_000).toISOString() };
    },
  };
}
