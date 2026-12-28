import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { inspect } from "./articles.mjs";

const origin = "https://emigrante.pl";
const locales = {en:"en_GB", es:"es_ES", uk:"uk_UA", ru:"ru_RU"};
const read = path => readFileSync(path,"utf8");
const escape = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");

export function articlePage(lang, post, body, alternates, chat) {
  const {title, href, excerpt, image} = post;
  const url = origin + href;
  const name = escape(title);
  const description = escape(excerpt);
  const schema = JSON.stringify({"@context":"https://schema.org","@type":"Article",
    headline:title, description:excerpt, inLanguage:lang, url, mainEntityOfPage:url,
    translationOfWork:{"@id":origin + post.original}, image:origin + image}).replaceAll("<","\\u003c");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${name}">
<meta property="og:locale" content="${locales[lang]}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin + image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${name}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${origin + image}">
<script type="application/ld+json">${schema}</script>
<style>
body{margin:auto;max-width:760px;padding:0 6vw 6rem;color:#0b1f3a;font:18px/1.7 system-ui;overflow-wrap:anywhere}
header{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;border-bottom:1px solid #ccd5dc;padding:1rem 0;margin-bottom:3rem}
a{color:#305d22;text-underline-offset:.2em}header a{font-weight:700}h1,h2,h3{line-height:1.16;text-wrap:balance}
h1{font-size:clamp(2rem,5vw,3.35rem);letter-spacing:-.03em;margin:1rem 0}h2{margin-top:2em}
img,video{max-width:100%;height:auto;border-radius:1rem}table{display:block;overflow:auto}td,th{padding:.5rem;border-bottom:1px solid #ccd5dc}
</style>
</head>
<body>
<header><a href="/${lang}/">emigrante.pl</a><nav>${post.languages}</nav></header>
<main><article>
<small>${escape(post.category)} · ${escape(post.date)}</small>
<h1>${name}</h1>
${body}
</article></main>
${chat}
</body></html>`;
}

export function generateTranslations() {
  // Dotychczasowe zapowiedzi mają jawne oznaczenie języka polskiego.
  const legacy = new Set([
    "/blog/kontrola-pip-agencja-zatrudnienia-cudzoziemcy.html",
    "/blog/zawody-deficytowe-2027-zezwolenie-na-prace.html",
    "/blog/oplata-skarbowa-cudzoziemcy-pelnomocnictwo.html",
  ]);
  const groups = new Map();
  const used = new Set();
  for (const lang of Object.keys(locales)) {
    const data = JSON.parse(read("src/i18n/locales/"+lang+".json"));
    for (const post of data.blog.items) {
      const {href, original, title} = post;
      if (!original && legacy.has(href)) continue;
      if (!/^\/blog\/[a-z0-9-]+\.html$/.test(original) || !existsSync("public"+original)
        || !href?.startsWith("/"+lang+"/blog/") || !/^\/[a-z]{2}\/blog\/[a-z0-9-]+\.html$/.test(href)
        || used.has(href) || existsSync("public"+href) || !title?.trim() || !post.excerpt?.trim()
        || !existsSync("public"+post.image)) throw Error("Niepoprawne dane wpisu: "+href);
      used.add(href);
      if (!groups.has(original)) groups.set(original, new Map());
      const group = groups.get(original);
      if (group.has(lang)) throw Error("Powtórzony język: "+href);
      group.set(lang,post);
    }
  }
  const chat = read("index.html").match(/<script src="\/czat-jezyki.js"[\s\S]*?<\/script>\s*<script[\s\S]*?<\/script>/)[0];
  let sitemap = read("dist/sitemap.xml");
  for (const [original,group] of groups) {
    const paths = [["pl",original], ...Array.from(group,([lang,p])=>[lang,p.href])];
    const alternates = [...paths,["x-default",original]].map(([l,path]) =>
      `<link rel="alternate" hreflang="${l}" href="${origin + path}">`).join("\n");
    const source = "dist"+original;
    writeFileSync(source,read(source).replace("</head>",alternates+"\n</head>"));
    for (const [lang,post] of group) {
      post.languages = paths.map(([l,path]) =>
        `<a lang="${l}" hreflang="${l}" href="${path}"${lang===l?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join(" · ");
      const html = articlePage(lang,post,read("content"+post.href),alternates,chat);
      const errors = inspect(html,post.href);
      if (errors.length) throw Error(post.href+" "+errors.join(", "));
      mkdirSync(dirname("dist"+post.href),{recursive:true});
      writeFileSync("dist"+post.href,html);
      sitemap = sitemap.replace("</urlset>","  <url><loc>"+origin+post.href+"</loc></url>\n</urlset>");
    }
  }
  writeFileSync("dist/sitemap.xml",sitemap);
}
