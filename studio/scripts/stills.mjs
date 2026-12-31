// usage: node scripts/stills.mjs <outPrefix> <frame,frame,...> [scale=0.5] [tabs=3]
import { renderStill, openBrowser } from "@remotion/renderer"; import { prepare } from "./env.mjs"; import fs from "node:fs"; import path from "node:path";
const [prefix, frames, scale = "0.5", tabs = "3"] = process.argv.slice(2); fs.mkdirSync(path.dirname(prefix), { recursive: true });
const o = await prepare(), list = frames.split(",").map(Number), t0 = Date.now();
const work = async () => { for (let f; (f = list.shift()) !== undefined; ) await renderStill({ ...o, frame: f, output: `${prefix}${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), onBrowserLog: (l) => { if (l.type === "error") console.log(f, l.text.slice(0, 400)); } }); };
await Promise.all(Array.from({ length: Number(tabs) }, work)); console.log("done", ((Date.now() - t0) / 1000).toFixed(0) + "s"); process.exit(0);
