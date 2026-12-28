import { generateTranslations } from "./translations.mjs";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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
addFacebookSharing();

function addFacebookSharing() {
  const labels = {
    pl: "Udostępnij na Facebooku",
    en: "Share on Facebook",
    uk: "Поділитися у Facebook",
    ru: "Поделиться в Facebook",
    es: "Compartir en Facebook",
  };
  const style = `<style>
article a.fb-share{display:inline-flex;align-items:center;gap:.6rem;box-sizing:border-box;max-width:100%;margin:1.5rem 0;padding:.75rem 1rem;border-radius:.6rem;background:#0866d9;color:white;font:600 16px/1.35 system-ui;text-decoration:none}
article a.fb-share:hover{background:#064fa9}
article a.fb-share:focus-visible{outline:3px solid #163456;outline-offset:3px}
.fb-share svg{flex:none}
</style>`;
  for (const lang of LANGS) {
    const dir = "dist" + home(lang) + "blog/";
    if (lang !== "pl" && !existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter(name => name.endsWith(".html"))) {
      const path = dir + file;
      const html = readFileSync(path, "utf8");
      const url = origin + home(lang) + "blog/" + file;
      if (!labels[lang] || !html.includes('rel="canonical" href="' + url + '"') ||
          html.split("</h1>").length !== 2 || html.split("</article>").length !== 2) throw Error(path);
      const button = `<a class="fb-share" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">
<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14 23V13h3.4l.6-4h-4V6.5C14 5.3 14.5 5 16 5h2V1.4A22 22 0 0 0 14.8 1C11.5 1 10 3 10 6v3H7v4h3v10z"/></svg>
${labels[lang]}</a>`;
      writeFileSync(path, html.replace("</head>", style + "</head>")
        .replace("</h1>", "</h1>\n" + button)
        .replace("</article>", button + "</article>"));
    }
  }
}
