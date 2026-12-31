// usage: node scripts/render.mjs <out.mp4> [scale=1.3333] [tabs=4] [from-to]
// Renders the picture, then muxes story/audio/mix.wav. scale 1.3333 = 1440x2560, 1 = 1080x1920. A frame range skips the audio.
import { renderMedia } from "@remotion/renderer"; import { prepare } from "./env.mjs"; import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const [out = "out/video.mp4", scale = "1.3333", tabs = "4", range] = process.argv.slice(2); fs.mkdirSync(path.dirname(out), { recursive: true });
const o = await prepare(), silent = range ? out : out.replace(/\.mp4$/, ".silent.mp4"), t0 = Date.now(); let last = -1;
await renderMedia({ ...o, codec: "h264", crf: 16, muted: true, imageFormat: "jpeg", jpegQuality: 95, colorSpace: "bt709", scale: Math.round(Number(scale) * 1080) / 1080, concurrency: Number(tabs), outputLocation: silent, ...(range ? { frameRange: range.split("-").map(Number) } : {}),
  onProgress: ({ renderedFrames: n }) => { if (n % 60 === 0 && n !== last) { last = n; console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + "s"); } } });
if (!range) { execFileSync("ffmpeg", ["-v", "error", "-y", "-i", silent, "-i", path.join(import.meta.dirname, "..", process.env.MIX ?? "story/audio/mix.wav"), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", out]); fs.unlinkSync(silent); }
console.log("rendered", out, ((Date.now() - t0) / 1000).toFixed(0) + "s"); process.exit(0);
