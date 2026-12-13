import { delay } from "../shared/delay";
import type { CatalogService } from "./types";

const MODELS: Record<string, string[]> = {
  Audi: ["A3", "A4", "A6", "Q3", "Q5", "Q7"],
  BMW: ["3 Series", "5 Series", "M4 Sports", "X3", "X5", "X6"],
  Chevrolet: ["Cobalt", "Malibu", "Tahoe", "Tracker"],
  Ford: ["Explorer", "Focus", "Fusion", "Mustang", "Ranger"],
  Honda: ["Accord", "Civic", "CR-V", "HR-V"],
  Hyundai: ["Accent", "Elantra", "Santa Fe", "Sonata", "Tucson"],
  Kia: ["Cerato", "K5", "Rio", "Sorento", "Sportage"],
  "Lada": ["Granta", "Niva", "Vesta"],
  "Land Rover": ["Defender", "Discovery", "Range Rover"],
  Lexus: ["ES", "LX", "NX", "RX"],
  "Mercedes-Benz": ["C-Class", "E-Class", "GLC", "GLE", "S-Class"],
  Mitsubishi: ["Lancer", "Outlander", "Pajero"],
  Nissan: ["Altima", "Patrol", "Qashqai", "X-Trail"],
  Toyota: ["Camry", "Corolla", "Land Cruiser", "Prado", "Prius", "RAV4"],
  Volkswagen: ["Golf", "Jetta", "Passat", "Tiguan"],
};

export const MOCK_ENGINE_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric", "Gas"].map((name, i) => ({ id: i + 1, name }));

export const MOCK_COLORS = [
  ["Black", "#121212"],
  ["White", "#F5F5F5"],
  ["Blue", "#1E6FE8"],
  ["Green", "#2DC23B"],
  ["Red", "#E5383B"],
  ["Yellow", "#F5CE2B"],
  ["Beige", "#E8DFC9"],
  ["Grey", "#8A8A8A"],
  ["Silver", "#C9CDD2"],
  ["Brown", "#7A4B2A"],
].map(([name, hex], i) => ({ id: i + 1, name, hex }));

const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Coupe", "Wagon", "Minivan", "Pickup", "Convertible"];

/** Test stand-in for the car catalogue (unit tests and local runs without the API). */
export const mockCatalogService: CatalogService = {
  async listMakes() {
    await delay(150);
    return Object.keys(MODELS);
  },
  async listModels(make) {
    await delay(150);
    return MODELS[make] ?? [];
  },
  async listEngineTypes() {
    return MOCK_ENGINE_TYPES;
  },
  async listColors() {
    return MOCK_COLORS;
  },
  async listBodyTypes() {
    return BODY_TYPES;
  },
  async listYears() {
    const next = new Date().getFullYear() + 1;
    return Array.from({ length: next - 1980 + 1 }, (_, i) => next - i);
  },
};
