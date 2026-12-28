import { generateTranslations } from "./translations.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { LANGS, home, render } from "../node_modules/.ssr/render.js";

const template = readFileSync("dist/index.html", "utf8");
const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const locales = { pl:"pl_PL", en:"en_GB", uk:"uk_UA", ru:"ru_RU", es:"es_ES" };
const origin = "https://emigrante.pl";
const alternates = [...LANGS, "x-default"].map(l =>
  `<link rel="alternate" hreflang="${l}" href="${origin}${home(l === "x-default" ? "pl" : l)}" />`
).join("\n    ");
const escape = s => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

for (const lang of LANGS) {
  const { body, title, description } = await render(lang);
  const url = origin + home(lang);
  const meta = { "og:locale":locales[lang], "og:url":url, "og:title":title,
    "og:description":description, "twitter:title":title, "twitter:description":description, description };
  const html = template
    .replace('<html lang="pl">', '<html lang="' + lang + '">')
    .replace(/<title>.*?<\/title>/, () => '<title>' + escape(title) + '</title>')
    .replace(/<link rel="canonical"[^>]+>/, '<link rel="canonical" href="' + url + '" />\n    ' + alternates)
    .replace(/<meta (name|property)="([^"]+)" content="[^"]*"[^>]*>/g, (tag, attr, key) =>
      Object.hasOwn(meta,key) ? '<meta ' + attr + '="' + key + '" content="' + escape(meta[key]) + '" />' : tag)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/, (_, start, data) => {
      const graph = JSON.parse(data);
      const [org, site, page] = graph["@graph"];
      org.description = description;
      site.inLanguage = LANGS;
      Object.assign(page, { "@id":url + "#webpage", url, name:title, description, inLanguage:lang });
      return start + JSON.stringify(graph).replaceAll("<", "\\u003c") + "</script>";
    })
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
  if (!html.includes("<h1") || !html.includes('rel="canonical" href="' + url + '"') ||
      !sitemap.includes("<loc>" + url + "</loc>") || !html.includes(alternates)) throw Error(url);
  mkdirSync("dist" + home(lang), { recursive:true });
  writeFileSync("dist" + home(lang) + "index.html", html);
  console.log(url, title);
}

generateTranslations();
