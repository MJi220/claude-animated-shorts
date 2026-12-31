// shared Remotion render options. CHROME = browser binary (default: Playwright's Chromium if present, else Remotion's own);
// GL = swangle (CPU) on machines without a GPU, angle with one.
import fs from "node:fs"; import path from "node:path"; import { bundle } from "@remotion/bundler"; import { selectComposition } from "@remotion/renderer";
const pw = "/opt/pw-browsers/chromium"; const root = path.resolve(import.meta.dirname, "..");
const find = () => { if (process.env.CHROME) return process.env.CHROME; try { const d = fs.readdirSync("/opt/pw-browsers").find((n) => /^chromium-\d/.test(n)); const p = `/opt/pw-browsers/${d}/chrome-linux64/chrome`; return fs.existsSync(p) ? p : fs.existsSync(pw) ? pw : null; } catch { return null; } };
export const prepare = async () => {
  const o = { serveUrl: await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") }), browserExecutable: find(), chromeMode: "chrome-for-testing", chromiumOptions: { gl: process.env.GL ?? "swangle" }, timeoutInMilliseconds: 240000 };
  return { ...o, composition: await selectComposition({ ...o, id: process.env.COMP ?? "BoredShort" }) };
};
