import { parse } from "parse5";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const origin = "https://emigrante.pl";
const attr = (node,key) => node.attrs?.find(a => a.name === key)?.value;
const ignored = new Set(["script","style","nav","footer","aside","button","template","noscript"]);
function children(node) {
  return (node.childNodes ?? []).filter(n => !ignored.has(n.tagName) && attr(n,"hidden") === undefined);
}
function nodes(node) {
  return [node, ...children(node).flatMap(nodes)];
}
const text = n => n.value ?? children(n).map(text).join("");
const clean = s => s.replace(/\s+/gu," ").trim();

export function inspect(html,path) {
  const page = nodes(parse(html));
  const article = page.find(n => n.tagName === "article");
  if (!article) return ["brak article"];
  const body = nodes(article);
  const tags = name => body.filter(n => n.tagName === name && clean(text(n)));
  const length = [...clean(tags("p").map(text).join(" "))].length;
  const errors = [];
  if (!page.some(n => n.tagName === "title" && clean(text(n)))) errors.push("brak title");
  if (tags("h1").length !== 1) errors.push("wymagany jeden H1");
  if (!tags("h2").length) errors.push("brak H2");
  if (length < 500) errors.push("poniżej 500 znaków w akapitach");
  const links = tags("a").flatMap(n => {
    const href = attr(n,"href")?.trim();
    if (!href || !URL.canParse(href,origin + path)) return [];
    const u = new URL(href,origin + path);
    return /^https?:$/.test(u.protocol) ? [u] : [];
  });
  const internal = u => ["emigrante.pl","www.emigrante.pl"].includes(u.hostname);
  if (!links.some(u => internal(u) && u.pathname !== path &&
    (["/","/en/","/es/","/uk/","/ru/"].includes(u.pathname) || existsSync("public"+u.pathname) || existsSync("content"+u.pathname)))) errors.push("brak linku wewnętrznego");
  if (!links.some(u => !internal(u))) errors.push("brak linku zewnętrznego");
  return errors;
}

let failed = false;
for (const file of readdirSync("public",{recursive:true})) {
  const path = "/" + file.replaceAll("\\","/");
  if (!path.endsWith(".html")) continue;
  const html = readFileSync("public"+path,"utf8").replaceAll("\r","");
  const errors = inspect(html,path);
  if (!errors.length) continue;
  console.error(path, errors.join(", "));
  failed = true;
}
if (failed) process.exitCode = 1;
