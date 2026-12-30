import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import { inspect } from "./articles.mjs";

const origin = "https://emigrante.pl";
const locales = {en:"en_GB", es:"es_ES", uk:"uk_UA", ru:"ru_RU"};
const read = path => readFileSync(path,"utf8");
const escape = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");

const logo = '<img src="/emigrante-foto.svg" alt="Emigrante Poland" width="212" height="50" style="display:block;width:212px;max-width:100%;height:auto;border-radius:0" />';

export function articlePage(lang, post, body, alternates, chat) {
  const {title, href, excerpt, image} = post;
  const url = origin + href;
  const name = escape(title);
  const description = escape(excerpt);
  const schema = JSON.stringify({"@context":"https://schema.org","@type":"Article",
    datePublished:post.date, headline:title, description:excerpt, inLanguage:lang, url, mainEntityOfPage:url,
    translationOfWork:{"@id":origin + post.original}, image:origin + image}).replaceAll("<","\\u003c");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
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
article button{background:#0b1f3a;color:white;font:inherit;padding:.6rem 1rem;border:none;border-radius:2rem;cursor:pointer}
article .cta-row{display:flex;flex-wrap:wrap;gap:1rem;align-items:center}
article .box,article .cta{margin:2rem 0;padding:1rem;background:#f4f7ed;border-radius:1rem}
article .box h2,article .cta h2{margin-top:0}
</style>
</head>
<body>
<header><a href="/${lang}/">${logo}</a><nav>${post.languages}</nav></header>
<main><article>
<small>${escape(post.category)} · ${escape(post.date)}</small>
<h1>${name}</h1>
<img class="article-photo" width="1200" height="630" src="${image}" alt="${escape(post.imageAlt)}">
${body}
</article></main>
<footer style="border-top:1px solid #ccd5dc;margin-top:2rem;padding-top:2rem"><a href="/${lang}/">${logo}</a></footer>
${chat}
</body></html>`;
}

export function generateTranslations() {
  const originals = JSON.parse(read("src/i18n/locales/pl.json")).blog.items;
  const catalog = new Map(originals.map(p => [p.href,p]));
  const files = readdirSync("public/blog").filter(f => f.endsWith(".html"));
  if (files.length !== originals.length || files.some(f => !catalog.has("/blog/"+f)))
    throw Error("Niepełny katalog polskich wpisów");
  const groups = new Map();
  const used = new Set();
  for (const lang of Object.keys(locales)) {
    const data = JSON.parse(read("src/i18n/locales/"+lang+".json"));
    for (const post of data.blog.items) {
      const {href, original, title} = post;
      if (!post.imageAlt || post.image !== catalog.get(original)?.image)
        throw Error("Brak opisu albo zdjęcie inne niż w oryginale: "+href);
      if (!catalog.has(original) || title === catalog.get(original).title || post.section !== catalog.get(original).section)
        throw Error("Brak odpowiednika lub tłumaczenia tytułu: "+href);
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
  for (const original of catalog.keys()) {
    if (groups.get(original)?.size !== Object.keys(locales).length)
      throw Error("Brakuje tłumaczenia: "+original);
  }
  const chat = read("index.html").match(/<script src="\/czat-jezyki.js"[\s\S]*?<\/script>\s*<script[\s\S]*?<\/script>/)[0];
  let sitemap = read("dist/sitemap.xml");
  for (const [original,group] of groups) {
    const paths = [["pl",original], ...Array.from(group,([lang,p])=>[lang,p.href])];
    const alternates = [...paths,["x-default",original]].map(([l,path]) =>
      `<link rel="alternate" hreflang="${l}" href="${origin + path}">`).join("\n");
    const source = "dist"+original;
    if (!read(source).includes('src="'+catalog.get(original).image+'"'))
      throw Error("Brak wspólnego zdjęcia w artykule: "+original);
    const languages = lang => paths.map(([l,path]) =>
      `<a lang="${l}" hreflang="${l}" href="${path}"${lang===l?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join(" · ");
    writeFileSync(source,read(source).replace("</head>",alternates+"\n</head>")
      .replace("<h1", '<nav aria-label="Język artykułu">'+languages("pl")+'</nav><h1'));
    for (const [lang,post] of group) {
      post.languages = languages(lang);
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
