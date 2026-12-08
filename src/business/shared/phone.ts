/** Azerbaijani mobile numbers: the user types the 9 national digits after +994. */
export const PHONE_DIGITS = 9;
export const COUNTRY_CODE = "+994";

/** Keeps only the national digits, dropping a pasted 994 or leading 0. */
export const normalizePhone = (input: string) =>
  input.replace(/\D/g, "").replace(/^994/, "").replace(/^0/, "").slice(0, PHONE_DIGITS);

/** "705495589" -> "70 549 55 89" */
export const formatPhone = (digits: string) =>
  [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(" ");
