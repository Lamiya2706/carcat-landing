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

/** TEST stand-in for the car catalogue until the CarCat Business API is connected. */
export const mockCatalogService: CatalogService = {
  async listMakes() {
    await delay(150);
    return Object.keys(MODELS);
  },
  async listModels(make) {
    await delay(150);
    return MODELS[make] ?? [];
  },
};
