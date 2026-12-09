import { BUSINESS_API_URL } from "./config";
import { createHttpClient } from "./http";

/** The one HTTP client for the CarCat Business API. */
export const businessHttp = createHttpClient(BUSINESS_API_URL);
