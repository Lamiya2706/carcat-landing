import { createContext, useContext, type ReactNode } from "react";
import { translate, useLocale, type Lang, type Translate } from "./useLocale";

type LocaleValue = { lang: Lang; setLang: (lang: Lang) => void; t: Translate };

const LocaleContext = createContext<LocaleValue>({ lang: "az", setLang: () => {}, t: translate("az") });

export function LocaleProvider({ children }: { children: ReactNode }) {
  return <LocaleContext.Provider value={useLocale()}>{children}</LocaleContext.Provider>;
}

/** Language state for the business panel. `t("English text")` returns the text in the chosen language. */
export const useLocaleContext = () => useContext(LocaleContext);
export const useT = () => useContext(LocaleContext).t;
