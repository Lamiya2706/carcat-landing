import avatar from "../../assets/business/avatar.webp";
import camry from "../../assets/business/car-camry.webp";
import castrolBadge from "../../assets/business/badge-castrol.webp";
import hyperBadge from "../../assets/business/service-badge.webp";
import { delay } from "../shared/delay";
import { readStored, writeStored } from "../shared/sessionStore";
import { MOCK_COLORS, MOCK_ENGINE_TYPES } from "./mockCatalogService";
import { moveCar, sortBySavedOrder } from "./order/carOrder";
import { sortByMileage, type NewVehicle, type SaveVehicleResult, type ServiceBadge, type Vehicle, type VehicleQuery, type VehicleService } from "./types";

const FLEET_SIZE = 24;

const HYPER: ServiceBadge = { name: "Hyper", imageUrl: hyperBadge };
const CASTROL: ServiceBadge = { name: "Castrol", imageUrl: castrolBadge };
/** Some cars have one badge, some two, some three (shown as two and "+1"). */
const badgesFor = (n: number): ServiceBadge[] => [[HYPER], [HYPER, CASTROL], [HYPER, CASTROL, { ...HYPER, name: "Hyper Premium" }]][(n + 1) % 3];
const seededId = (n: number) => `veh-${n}`;
const isSeeded = (id: string) => /^veh-\d+$/.test(id) && Number(id.slice(4)) <= FLEET_SIZE;

/** A fleet of 24 cars that looks like the Figma table, with enough variety to try search and paging. */
const buildFleet = (): Vehicle[] =>
  Array.from({ length: FLEET_SIZE }, (_, i) => {
    const n = i + 1;
    return withAssets({
      id: seededId(n),
      make: "Toyota",
      model: "Camry",
      year: 2018 + (i % 6),
      bodyType: "Sedan",
      plate: `${String(10 + ((i * 7) % 89)).padStart(2, "0")}-${["ES", "AB", "RT", "KM"][i % 4]}-${String(n).padStart(3, "0")}`,
      engineType: i % 5 === 4 ? "Hybrid" : "Petrol",
      engineTypeId: i % 5 === 4 ? 3 : 1,
      engineCc: 2494,
      vin: `8GACJKLS2PF2014${String(n).padStart(2, "0")}`,
      vinType: "standard",
      mileageKm: 125_600 - i * 3_150,
      color: "White",
      colorId: 2,
    });
  });

/**
 * Pictures are build assets whose URLs change between deploys, so they are not stored:
 * the seeded cars get them back on every read.
 */
function withAssets(v: Vehicle): Vehicle {
  if (!isSeeded(v.id)) return v;
  return { ...v, imageUrl: camry, serviceBadges: badgesFor(Number(v.id.slice(4))), driver: { name: "Elçin Salmanov", avatarUrl: avatar } };
}

const withoutAssets = ({ imageUrl: _i, serviceBadges: _b, driver: _d, ...rest }: Vehicle): Vehicle => rest;

/** The stored car for a form input: names for the ids. */
const fromInput = ({ engineTypeId, colorId, ...rest }: NewVehicle) => ({
  ...rest,
  engineTypeId,
  engineType: MOCK_ENGINE_TYPES.find((e) => e.id === engineTypeId)?.name ?? "",
  colorId,
  color: MOCK_COLORS.find((c) => c.id === colorId)?.name,
});

const compact = (s: string) => s.toLowerCase().replace(/[\s-]/g, "");

const matches = (vehicle: Vehicle, search: string) => {
  const q = compact(search);
  return !q || compact(`${vehicle.make}${vehicle.model}${vehicle.plate}`).includes(q);
};

/** Test stand-in for the car API (unit tests and local runs). `empty: true` starts with no cars. */
export function createMockVehicleService({ empty = false } = {}): VehicleService {
  const storeKey = empty ? "ccb-garage-empty" : "ccb-garage";
  let garage: Vehicle[] = (readStored<Vehicle[]>(storeKey) ?? (empty ? [] : buildFleet())).map(withAssets);
  const persist = () => writeStored(storeKey, garage.map(withoutAssets));

  const find = (id: string) => garage.find((v) => v.id === id) ?? null;

  /** The duplicate checks a real backend would do; `exceptId` skips the car being edited. */
  function conflict(input: NewVehicle, exceptId?: string): SaveVehicleResult | null {
    const others = garage.filter((v) => v.id !== exceptId);
    if (others.some((v) => compact(v.vin) === compact(input.vin))) {
      return { ok: false, error: "A car with this VIN is already in your garage.", field: "vin" };
    }
    if (others.some((v) => compact(v.plate) === compact(input.plate))) {
      return { ok: false, error: "A car with this plate number is already in your garage.", field: "plate" };
    }
    return null;
  }

  function replace(vehicle: Vehicle) {
    garage = garage.map((v) => (v.id === vehicle.id ? vehicle : v));
    persist();
    return vehicle;
  }

  return {
    async listVehicles({ search, page, pageSize, sort }: VehicleQuery) {
      await delay(250);
      const found = sortByMileage(sortBySavedOrder(garage), sort).filter((v) => matches(v, search));
      const start = (page - 1) * pageSize;
      return { items: found.slice(start, start + pageSize), total: found.length };
    },

    async checkVin(vin) {
      await delay(300);
      if (garage.some((v) => compact(v.vin) === compact(vin))) return { ok: false, error: "A car with this VIN code already exists" };
      // a pretend decoder: Toyota VINs (JT…) decode to a Camry
      if (vin.startsWith("JT")) {
        return { ok: true, details: { make: "Toyota", model: "Camry", year: 2020, bodyType: "Sedan", engineType: "Petrol", engineCc: 2494, vinProvidedFields: ["brand", "model", "modelYear", "bodyType", "engineType", "engineVolume"] } };
      }
      // a car CarCat already knows (an app customer's): its plate, mileage and colour come back too
      if (vin.startsWith("KN")) {
        return { ok: true, details: { make: "Kia", model: "Sportage", year: 2021, plate: "88-BX-793", mileageKm: 42000, colorId: 1, vinProvidedFields: ["brand", "model", "modelYear"] } };
      }
      return { ok: true, details: { vinProvidedFields: [] } };
    },

    async moveVehicle(id, toId) {
      await delay(100);
      moveCar(sortBySavedOrder(garage), id, toId);
    },

    async getVehicle(id) {
      await delay(250);
      return find(id);
    },

    async addVehicle(input) {
      await delay(600);
      const rejected = conflict(input);
      if (rejected) return rejected;
      const vehicle: Vehicle = {
        ...fromInput(input),
        id: `veh-${Date.now()}`,
      };
      garage = [vehicle, ...garage];
      persist();
      return { ok: true, vehicle };
    },

    async updateVehicle(id, changes) {
      await delay(500);
      const current = find(id);
      if (!current) return { ok: false, error: "This car is no longer in your garage." };
      const rejected = conflict(changes, id);
      if (rejected) return rejected;
      return { ok: true, vehicle: replace({ ...current, ...fromInput(changes) }) };
    },

    async updateMileage(id, mileageKm) {
      await delay(400);
      const current = find(id);
      if (!current) throw new Error("Vehicle not found");
      return replace({ ...current, mileageKm });
    },

    async deleteVehicle(id) {
      await delay(500);
      garage = garage.filter((v) => v.id !== id);
      persist();
    },

    // demo cars show their bundled pictures (imageUrl); the stand-in has no AI photos
    async getPhoto() {
      await delay(100);
      return null;
    },

    async generatePhoto() {
      await delay(300);
      return { message: "Your photo is being prepared", remainingSeconds: 300 };
    },
  };
}
