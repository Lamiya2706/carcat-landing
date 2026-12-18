// Cloudflare Pages Function for every /business/... address of this site.
//
// The CarCat Business panel is its own app (repo Lamiya2706/carcat-business, Cloudflare Pages project carcat-business).
// - Test site (staging.carcat.app and the staging preview): the test panel is shown right here, at /business/,
//   by fetching it from its preview. The panel's staging build uses /business/ as its base path.
// - Live site (carcat.app): old /business/... links move to the same page on https://business.carcat.app/.
// GitHub Pages ignores this folder; there, the pages written by scripts/prerender.mjs forward instead.

const LIVE_HOSTS = new Set(["carcat.app", "www.carcat.app", "carcat-7ib.pages.dev"]);
const LIVE_PANEL = "https://business.carcat.app";
const TEST_PANEL = "https://staging.carcat-business.pages.dev";
const PREFIX = "/business";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const rest = url.pathname.slice(PREFIX.length) || "/";

  if (LIVE_HOSTS.has(url.hostname)) {
    return Response.redirect(`${LIVE_PANEL}${rest}${url.search}`, 301);
  }
  if (url.pathname === PREFIX) {
    return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);
  }

  const upstream = await fetch(new Request(`${TEST_PANEL}${rest}${url.search}`, request), { redirect: "manual" });
  const response = new Response(upstream.body, upstream);
  // Keep any redirect from the panel's host on this site, under /business/.
  const location = upstream.headers.get("Location");
  if (location) {
    const target = new URL(location, TEST_PANEL);
    if (target.origin === TEST_PANEL) {
      response.headers.set("Location", `${PREFIX}${target.pathname}${target.search}${target.hash}`);
    }
  }
  return response;
}
