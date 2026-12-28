import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { articlePage } from "./translations.mjs";
import { parse } from "parse5";
import test from "node:test";

for (const lang of ["en","es","uk","ru"]) {
  const posts = JSON.parse(readFileSync("src/i18n/locales/"+lang+".json","utf8")).blog.items;
  for (const post of posts) test(lang+" "+post.title, () => {
    const href = "/"+lang+"/blog/test.html";
    const html = articlePage(lang,{...post, href, original:post.original ?? post.href, languages:""},"<p>Test</p>","","");
    const nodes = n => [n,...(n.childNodes ?? []).flatMap(nodes)];
    const all = nodes(parse(html));
    const find = tag => all.find(n=>n.tagName===tag);
    const attr = (n,k) => n.attrs?.find(a=>a.name===k)?.value;
    assert.equal(attr(find("html"),"lang"),lang);
    assert.equal(attr(find("link"),"href"),"https://emigrante.pl"+href);
    for (const tag of ["title","h1"]) assert.equal(find(tag).childNodes[0].value,post.title);
    for (const key of ["og:title","twitter:title"]) {
      const meta = all.find(n=>attr(n,"property")===key || attr(n,"name")===key);
      assert.equal(attr(meta,"content"),post.title);
    }
    assert.equal(JSON.parse(find("script").childNodes[0].value).headline,post.title);
  });
}
