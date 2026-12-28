import { renderToString } from "react-dom/server";
import App from "./App";
import i18n from "./i18n";
export { LANGS, home } from "./i18n";

export async function render(lang: string) {
  await i18n.changeLanguage(lang);
  return { body: renderToString(<App />), title: i18n.t("meta.title"), description: i18n.t("meta.description") };
}
