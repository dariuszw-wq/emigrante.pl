import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import pl from "./locales/pl.json";
import en from "./locales/en.json";
import uk from "./locales/uk.json";
import ru from "./locales/ru.json";
import es from "./locales/es.json";

export const LANGS = ["pl", "en", "uk", "ru", "es"] as const;
export type Lang = (typeof LANGS)[number];

i18n

  .use(initReactI18next)
  .init({
    resources: {
      pl: { translation: pl },
      en: { translation: en },
      uk: { translation: uk },
      ru: { translation: ru },
      es: { translation: es },
    },
    fallbackLng: "pl",
    supportedLngs: [...LANGS],
    nonExplicitSupportedLngs: true,
    load: "languageOnly",
    lng: typeof window === "undefined" ? "pl" : languageFromPath(window.location.pathname),
    initImmediate: false,
    interpolation: { escapeValue: false },
    returnObjects: true,
  });

export function languageFromPath(path: string): Lang {
  return LANGS.find(l => path.split("/")[1] === l) ?? "pl";
}

export const home = (lang: Lang) => lang === "pl" ? "/" : "/" + lang + "/";
export default i18n;
