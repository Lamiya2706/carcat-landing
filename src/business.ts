/**
 * Where the "CarCat Business" button in the header sends people: the business panel, its own site
 * (repo Lamiya2706/carcat-business). VITE_BUSINESS_URL overrides it per build, e.g. the test site.
 */
export const BUSINESS_URL: string = import.meta.env.VITE_BUSINESS_URL || "https://business.carcat.app/login/";

/** Hidden on the live site for now; set to true to bring the button back. */
export const SHOW_BUSINESS: boolean = false;
