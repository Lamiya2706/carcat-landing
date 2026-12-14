/**
 * Where the CarCat Business API lives. Override per build with VITE_BUSINESS_API_URL
 * (for example http://localhost:9090 when running the backend locally).
 */
export const DEFAULT_BUSINESS_API_URL = "https://digital-innovation.agency/auth/server";

export const BUSINESS_API_URL = (import.meta.env.VITE_BUSINESS_API_URL || DEFAULT_BUSINESS_API_URL).replace(/\/+$/, "");

/** The business car API (My Cars, Add vehicle, Vehicle details, car catalogues): the Carland service. */
export const DEFAULT_BUSINESS_CAR_API_URL = "https://digital-innovation.agency/carland/server-carland";

/** VITE_BUSINESS_CAR_API_URL overrides it per build. */
export const BUSINESS_CAR_API_URL = (import.meta.env.VITE_BUSINESS_CAR_API_URL || DEFAULT_BUSINESS_CAR_API_URL).replace(/\/+$/, "");
