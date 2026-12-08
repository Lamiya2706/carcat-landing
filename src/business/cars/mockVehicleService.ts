import camry from "../../assets/business/car-camry.webp";
import { delay } from "../shared/delay";
import type { Vehicle, VehicleQuery, VehicleService } from "./types";

/** A fleet of 24 cars that looks like the Figma table, with enough variety to try search and paging. */
const buildFleet = (): Vehicle[] =>
  Array.from({ length: 24 }, (_, i) => {
    const n = i + 1;
    return {
      id: `veh-${n}`,
      make: "Toyota",
      model: "Camry",
      year: 2018 + (i % 6),
      bodyType: "Sedan",
      plate: `${String(10 + ((i * 7) % 89)).padStart(2, "0")}-${["ES", "AB", "RT", "KM"][i % 4]}-${String(n).padStart(3, "0")}`,
      fuel: i % 5 === 4 ? "hybrid" : "petrol",
      engineLitres: 2.5,
      vin: `8GACJKLS2PF2014${String(n).padStart(2, "0")}`,
      mileageKm: 125_600 - i * 3_150,
      imageUrl: camry,
      maintenance: [
        { part: "brakePads", wear: 0.15 + ((i * 13) % 30) / 100 },
        { part: "battery", wear: 0.1 + ((i * 29) % 25) / 100 },
        { part: "sparkPlugs", wear: 0.05 + ((i * 17) % 20) / 100 },
      ],
    };
  });

const matches = (vehicle: Vehicle, search: string) => {
  const q = search.trim().toLowerCase().replace(/[\s-]/g, "");
  if (!q) return true;
  const haystack = `${vehicle.make}${vehicle.model}${vehicle.plate}`.toLowerCase().replace(/[\s-]/g, "");
  return haystack.includes(q);
};

/** TEST stand-in until the CarCat Business API is connected. `empty: true` shows a garage with no cars. */
export function createMockVehicleService({ empty = false } = {}): VehicleService {
  const fleet = empty ? [] : buildFleet();
  return {
    async listVehicles({ search, page, pageSize }: VehicleQuery) {
      await delay(250);
      const found = fleet.filter((v) => matches(v, search));
      const start = (page - 1) * pageSize;
      return { items: found.slice(start, start + pageSize), total: found.length };
    },
  };
}
