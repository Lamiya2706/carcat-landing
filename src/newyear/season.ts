/** The New Year look switches itself off after this moment (Baku time). */
const ENDS = Date.parse("2027-01-05T00:00:00+04:00");

/** False during the static build, so crawlers and link previews never get the seasonal page. */
export const isNewYear = () => typeof window !== "undefined" && Date.now() < ENDS;
