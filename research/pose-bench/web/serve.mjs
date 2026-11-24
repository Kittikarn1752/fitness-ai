// Tiny static server for the R-01 bench (localhost only).
//   /                      → this folder (index.html, bench.mjs)
//   /mp/...                → node_modules/@mediapipe/tasks-vision (pinned 1.2.3; no CDN)
//   /models/...            → ../models/mediapipe (.task files, git-ignored)
//   /rules.js              → web/src/lib/pose/rep-rules.ts with types stripped (same code the app uses)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { stripTypeScriptTypes } from "node:module";

const here = resolve(import.meta.dirname);
const roots = {
  "/mp/": join(here, "node_modules/@mediapipe/tasks-vision/"),
  "/models/": resolve(here, "../models/mediapipe/"),
  "/": here,
};
const rules = resolve(here, "../../../web/src/lib/pose/rep-rules.ts");
const mime = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".task": "application/octet-stream", ".json": "application/json" };

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/rules.js") {
      const js = stripTypeScriptTypes(await readFile(rules, "utf8"), { mode: "strip" });
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
      return;
    }
    const [prefix, dir] = Object.entries(roots).find(([p]) => path.startsWith(p));
    const file = normalize(join(dir, path.slice(prefix.length) || "index.html"));
    if (!file.startsWith(normalize(dir))) throw new Error("outside root");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": mime[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
}).listen(5180, "127.0.0.1", () => console.log("pose bench on http://127.0.0.1:5180"));
