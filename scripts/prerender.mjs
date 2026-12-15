// After `vite build`, writes every docs page as its own index.html, rendered
// on the server and then hydrated in the browser, plus a 404.html that
// shows home. Run by `npm run build`; reads the server build in demo/.ssr.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const dist = "demo/dist";
const { page, paths } = await import("../demo/.ssr/prerender.js");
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
await rm("demo/.ssr", { recursive: true, force: true });
console.log(`prerendered ${all.length} pages`);
