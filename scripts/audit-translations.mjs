import { articlePage } from "./translations.mjs";
import { inspect } from "./articles.mjs";
import { readFileSync } from "node:fs";

const read = file => readFileSync(file, "utf8");
const posts = lang => JSON.parse(read("src/i18n/locales/" + lang + ".json")).blog.items;
const originals = posts("pl");
for (const lang of ["en", "uk", "ru", "es"]) {
  const items = posts(lang);
  for (const original of originals) {
    const post = items.find(item => item.original === original.href);
    if (!post?.href.startsWith("/" + lang + "/blog/")) throw Error(lang + " " + original.href);
    const body = read("content" + post.href);
    const page = articlePage(lang, {...post, languages:""}, body, "", "");
    const errors = inspect(page, post.href);
    if (body.includes('href="/blog/')) errors.push("Link do polskiego artykułu");
    if (errors.length) throw Error(post.href + ": " + errors.join(", "));
  }
  console.log(lang, originals.length);
}
