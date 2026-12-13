import { BUSINESS_API_URL, BUSINESS_CAR_API_URL } from "./config";
import { createHttpClient } from "./http";

/** The one HTTP client for the CarCat Business API. */
export const businessHttp = createHttpClient(BUSINESS_API_URL);

/** Client for the business car API. */
export const businessCarHttp = createHttpClient(BUSINESS_CAR_API_URL);
