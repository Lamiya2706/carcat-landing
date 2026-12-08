import camry from "../../assets/business/car-camry.webp";
import { delay } from "../shared/delay";
import type { NewVehicle, Vehicle, VehicleQuery, VehicleService } from "./types";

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
      vinType: "standard",
      mileageKm: 125_600 - i * 3_150,
      color: "White",
      imageUrl: camry,
      maintenance: [
        { part: "brakePads", wear: 0.15 + ((i * 13) % 30) / 100 },
        { part: "battery", wear: 0.1 + ((i * 29) % 25) / 100 },
        { part: "sparkPlugs", wear: 0.05 + ((i * 17) % 20) / 100 },
      ],
    };
  });

/** Cars added in this browser tab, so they survive going back to My Cars. */
const ADDED_KEY = "ccb-added-vehicles";

function readAdded(): Vehicle[] {
  try {
    return JSON.parse(sessionStorage.getItem(ADDED_KEY) ?? "[]") as Vehicle[];
  } catch {
    return [];
  }
}

function saveAdded(vehicles: Vehicle[]) {
  try {
    sessionStorage.setItem(ADDED_KEY, JSON.stringify(vehicles));
  } catch {
    /* storage unavailable: the car is kept until the page reloads */
  }
}

const compact = (s: string) => s.toLowerCase().replace(/[\s-]/g, "");

const matches = (vehicle: Vehicle, search: string) => {
  const q = compact(search);
  return !q || compact(`${vehicle.make}${vehicle.model}${vehicle.plate}`).includes(q);
};

/** TEST stand-in until the CarCat Business API is connected. `empty: true` starts with no cars. */
export function createMockVehicleService({ empty = false } = {}): VehicleService {
  const fleet = empty ? [] : buildFleet();
  let added = readAdded();
  const all = () => [...added, ...fleet];

  return {
    async listVehicles({ search, page, pageSize }: VehicleQuery) {
      await delay(250);
      const found = all().filter((v) => matches(v, search));
      const start = (page - 1) * pageSize;
      return { items: found.slice(start, start + pageSize), total: found.length };
    },

    async addVehicle(input: NewVehicle) {
      await delay(600);
      if (all().some((v) => compact(v.vin) === compact(input.vin))) {
        return { ok: false, error: "A car with this VIN is already in your garage.", field: "vin" };
      }
      if (all().some((v) => compact(v.plate) === compact(input.plate))) {
        return { ok: false, error: "A car with this plate number is already in your garage.", field: "plate" };
      }
      const vehicle: Vehicle = {
        ...input,
        id: `veh-${Date.now()}`,
        maintenance: [
          { part: "brakePads", wear: 0 },
          { part: "battery", wear: 0 },
          { part: "sparkPlugs", wear: 0 },
        ],
      };
      added = [vehicle, ...added];
      saveAdded(added);
      return { ok: true, vehicle };
    },
  };
}
