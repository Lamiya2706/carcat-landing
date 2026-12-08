import { useCallback, useEffect, useState } from "react";
import { AZ } from "./az";

export type Lang = "en" | "az";
export type Translate = (source: string) => string;

/** Same storage key as the landing page, so the language choice carries over between the site and the panel. */
const STORAGE_KEY = "cc-lang";
const DEFAULT_LANG: Lang = "az";

const readLang = (): Lang => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "en" || stored === "az" ? stored : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
};

export const translate =
  (lang: Lang): Translate =>
  (source) =>
    lang === "az" && source in AZ ? AZ[source] : source;

/** Current language, a setter that remembers the choice, and `t` for translating English source strings. */
export function useLocale() {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  // read after mount so the prerendered HTML and the first client render agree
  useEffect(() => setLangState(readLang()), []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable: keep the choice for this visit only */
    }
  }, []);

  return { lang, setLang, t: translate(lang) };
}
