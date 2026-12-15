import { ApiError } from "./http";

const GENERIC = "Something went wrong. Please try again.";

/**
 * What to tell the person when a change is refused: the backend's own (localised) message for a 4xx
 * answer, e.g. a partner's locked service; otherwise the generic English source string for t().
 */
export const apiErrorMessage = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500 && error.code !== "UNEXPECTED_RESPONSE" ? error.message : GENERIC;
