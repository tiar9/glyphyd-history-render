import { chromium } from "playwright";
import { createServer } from "vite";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";

const FPS = 30, DURATION = 30, TOTAL = FPS * DURATION;
await mkdir("output", { recursive: true });
const server = await createServer({ server: { host: "127.0.0.1", port: 4173, strictPort: true } });
await server.listen();

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__ready === true, { timeout: 60000 });

const ffmpeg = spawn("ffmpeg", [
  "-y", "-f", "image2pipe", "-vcodec", "png", "-r", String(FPS), "-i", "-",
  "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
  "-pix_fmt", "yuv420p", "-movflags", "+faststart",
  "output/roman-empire-30s.mp4"
], { stdio: ["pipe", "inherit", "inherit"] });

for (let frame = 0; frame < TOTAL; frame++) {
  await page.evaluate(t => window.renderAt(t), frame / FPS);
  const png = await page.screenshot({ type: "png" });
  if (!ffmpeg.stdin.write(png)) await new Promise(resolve => ffmpeg.stdin.once("drain", resolve));
  if (frame % 90 === 0) console.log(`Rendered ${frame}/${TOTAL} frames`);
}
ffmpeg.stdin.end();
const code = await new Promise((resolve, reject) => {
  ffmpeg.on("close", resolve);
  ffmpeg.on("error", reject);
});
await browser.close();
await server.close();
if (code !== 0) throw new Error(`FFmpeg exited with code ${code}`);
console.log("MP4 ready: output/roman-empire-30s.mp4");
