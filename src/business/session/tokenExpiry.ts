/** The payload of a JWT, or undefined when it can't be read. */
function tokenClaims(token: string): Record<string, unknown> | undefined {
  const payload = token.split(".")[1];
  if (!payload) return undefined;
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payload.length / 4) * 4, "="));
    const claims: unknown = JSON.parse(json);
    return claims && typeof claims === "object" ? (claims as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

/** Epoch ms when a JWT expires (its `exp` claim), or undefined when the token has none or can't be read. */
export function tokenExpiry(token: string): number | undefined {
  const exp = tokenClaims(token)?.exp;
  return typeof exp === "number" ? exp * 1000 : undefined;
}

/** The business user id in a business access token (claim `X-Business-User-Id`), if it has one. */
export function tokenBusinessUserId(token: string): number | undefined {
  const id = Number(tokenClaims(token)?.["X-Business-User-Id"]);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}
