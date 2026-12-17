/** Pages of the CarCat Business panel and their URLs (relative to the site's base path). */
export type BusinessView = "login" | "signup" | "cars" | "addCar" | "carDetails" | "maintenance" | "history" | "settings";

const BASE = import.meta.env.BASE_URL;

const SEGMENTS: Record<BusinessView, string> = {
  login: "login",
  signup: "signup",
  cars: "cars",
  addCar: "cars/add",
  carDetails: "cars/details",
  maintenance: "maintenance",
  history: "history",
  settings: "settings",
};

export const businessPath = (view: BusinessView) => `${BASE}business/${SEGMENTS[view]}/`;
/** One static page serves every car, so the id travels in the query: /business/cars/details/?id=veh-1 */
export const vehicleDetailsPath = (id: string) => `${businessPath("carDetails")}?id=${encodeURIComponent(id)}`;
/** Where a car opens from My Cars (Elchin, 2026-12-17): its Maintenance page. */
export const carMaintenancePath = (id: string) => `${businessPath("maintenance")}?id=${encodeURIComponent(id)}`;
export const vehicleIdFromLocation = () => new URLSearchParams(location.search).get("id");
/** Maintenance and Digital history keep the chosen car in the address (?id=…), so a reload or a shared link shows the same car. */
export function rememberVehicleInLocation(id: string) {
  const url = new URL(location.href);
  url.searchParams.set("id", id);
  history.replaceState(history.state, "", url);
}

export const siteHome = BASE;
export const termsPath = `${BASE}terms-of-service/`;
export const privacyPath = `${BASE}privacy-policy/`;

/** The business view for a path relative to the site root, or null when the path is not a business page. */
export function businessViewFor(path: string): BusinessView | null {
  const p = path.replace(/\/+$/, "");
  if (p === "/business" || p === "/business/login") return "login";
  if (p === "/business/signup") return "signup";
  if (p === "/business/cars") return "cars";
  if (p === "/business/cars/add") return "addCar";
  if (p === "/business/cars/details") return "carDetails";
  if (p === "/business/maintenance") return "maintenance";
  if (p === "/business/history") return "history";
  if (p === "/business/settings") return "settings";
  return null;
}
