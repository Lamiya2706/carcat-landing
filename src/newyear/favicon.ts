import { isNewYear } from "./season";

/** During the New Year season the browser tab icon wears the Santa hat too. */
export function dressFavicon() {
  if (!isNewYear()) return;
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')) {
    link.removeAttribute("sizes");
    link.type = "image/png";
    link.href = import.meta.env.BASE_URL + "icons/favicon-newyear.png";
  }
}
