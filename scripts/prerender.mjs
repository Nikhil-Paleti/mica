// After `vite build`, writes every docs page as its own index.html, rendered
// on the server and then hydrated in the browser, plus a 404.html that
// shows home, a .md twin of each group and entry page, llms.txt,
// llms-full.txt, sitemap.xml and robots.txt. Run by `npm run build`; reads the server build in demo/.ssr.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const dist = "demo/dist";
const { full, llms, markdown, page, paths, robots, sitemap } =
  await import("../demo/.ssr/prerender.js");
const template = await readFile(join(dist, "index.html"), "utf8");
const base = process.env.MICA_BASE ?? "/";

const html = (address) => {
  const { head, body } = page(address);
  return template
    .replace("</head>", `${head}</head>`)
    .replace('<div id="app"></div>', `<div id="app">${body}</div>`);
};

const all = paths(base);
for (const path of all) {
  const file = join(dist, path.slice(base.length), "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html(path));
}
await writeFile(join(dist, "404.html"), html(base));
for (const { path, text } of markdown(base)) {
  await writeFile(join(dist, path.slice(base.length)), text);
}
await writeFile(join(dist, "llms.txt"), llms(base));
await writeFile(join(dist, "llms-full.txt"), full(base));
await writeFile(join(dist, "sitemap.xml"), sitemap(base));
await writeFile(join(dist, "robots.txt"), robots(base));
await rm("demo/.ssr", { recursive: true, force: true });
console.log(`prerendered ${all.length} pages`);
