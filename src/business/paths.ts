/** Pages of the CarCat Business panel and their URLs (relative to the site's base path). */
export type BusinessView = "login" | "signup" | "cars";

const BASE = import.meta.env.BASE_URL;

export const businessPath = (view: BusinessView) => `${BASE}business/${view}/`;
export const siteHome = BASE;
export const termsPath = `${BASE}terms-of-service/`;
export const privacyPath = `${BASE}privacy-policy/`;

/** The business view for a path relative to the site root, or null when the path is not a business page. */
export function businessViewFor(path: string): BusinessView | null {
  const p = path.replace(/\/+$/, "");
  if (p === "/business" || p === "/business/login") return "login";
  if (p === "/business/signup") return "signup";
  if (p === "/business/cars") return "cars";
  return null;
}
