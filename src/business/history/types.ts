import type { IsoDate } from "../shared/dates";

/** Amounts are whole manats (₼), as the service center invoiced them. */
export type LineItem = { name: string; price: number };

export type ServiceCenter = { name: string; logoUrl?: string };

/** One completed visit to a service center (Figma: Digital history card). */
export type ServiceVisit = {
  id: string;
  center: ServiceCenter;
  date: IsoDate;
  /** Local time, "11:30". */
  time: string;
  mileageKm: number;
  package?: LineItem;
  services: LineItem[];
  products: LineItem[];
  inspection?: { price: number; note?: string };
  /** Taken off the subtotal; 0 when there was none. */
  discount: number;
};

export type ShareFormat = "pdf" | "jpg";
export type ShareOptions = { showPrices: boolean; format: ShareFormat };

/** A link to the car's history that anyone with the QR code can open until it expires. */
export type ShareLink = { url: string; expiresAt: string };

/** Everything the Digital history screen needs from the backend. Swap the implementation in historyService.ts. */
export interface HistoryService {
  /** Visits, newest first. */
  listVisits(vehicleId: string): Promise<ServiceVisit[]>;
  createShareLink(vehicleId: string, options: ShareOptions): Promise<ShareLink>;
}
