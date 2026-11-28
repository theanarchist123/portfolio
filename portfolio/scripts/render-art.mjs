// Renders scripts/art.js into public/art/*.webp using a local Chrome.
//   node scripts/render-art.mjs            -> all
//   node scripts/render-art.mjs hero eyes  -> only some
// Needs puppeteer-core:  npm i -D puppeteer-core
// NOTE: this overwrites files in public/art. If you have replaced one with your own artwork,
// pass only the names you want re-drawn.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "art");
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage();
await page.setContent("<!doctype html><body></body>");
await page.addScriptTag({ content: readFileSync(path.join(root, "scripts", "art.js"), "utf8") });
const names = process.argv.length > 2 ? process.argv.slice(2) : await page.evaluate(() => Object.keys(window.ART));
for (const name of names) {
  const data = await page.evaluate((n) => window.ART[n]().toDataURL("image/webp", 0.86), name);
  const buf = Buffer.from(data.split(",")[1], "base64");
  writeFileSync(path.join(out, `${name}.webp`), buf);
  console.log(name.padEnd(6), (buf.length / 1024).toFixed(0), "KB");
}
await browser.close();
