/* global process */
// Перевірки, яким потрібен справжній рендеринг (геометрія, контраст): jsdom їх не рахує.
// Знімок сторінки з jsdom відкривається у headless Chrome без нових пакетів. Ширини вікна —
// це фрейми потрібної ширини, тому медіазапити теми спрацьовують так само, як у вікні.
// Chrome шукається на типових місцях або в CHROME_PATH; у CI він обов'язковий.
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

export const chromePath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((path) => path && existsSync(path));

// Без Chrome перевірки пропускаються лише на машині розробника.
export const noBrowser = !chromePath && !process.env.CI;

export const snapshot = () => `<!doctype html>${document.documentElement.outerHTML}`;

// measure(win) виконується всередині сторінки кожної ширини; scripts — код, потрібний йому там (axe).
export const inBrowser = async (html, measure, { widths = [1280], height = 800, script = "" } = {}) => {
  if (!chromePath) throw new Error("Немає Chrome: задайте CHROME_PATH");
  const dir = mkdtempSync(join(tmpdir(), "toolsnap-view-"));
  const embed = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
  const page = `<!doctype html><meta charset="utf-8"><body><script>
(async () => {
  const out = {};
  try {
    for (const width of ${embed(widths)}) {
      const frame = document.createElement("iframe");
      frame.style.cssText = "border:0;width:" + width + "px;height:${height}px";
      const loaded = new Promise((done) => { frame.onload = done; });
      frame.srcdoc = ${embed(html)};
      document.body.appendChild(frame);
      await loaded;
      const win = frame.contentWindow;
      if (${embed(script)}) win.eval(${embed(script)});
      out[width] = await (${measure.toString()})(win);
      frame.remove();
    }
  } catch (error) { out.error = String(error); }
  const result = document.createElement("pre");
  result.id = "result";
  result.textContent = encodeURIComponent(JSON.stringify(out));
  document.body.appendChild(result);
})();
</script></body>`;
  try {
    const file = join(dir, "page.html");
    writeFileSync(file, page);
    const { stdout } = await promisify(execFile)(
      chromePath,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-first-run",
        `--user-data-dir=${join(dir, "profile")}`,
        "--window-size=2000,1200",
        "--virtual-time-budget=30000",
        "--dump-dom",
        pathToFileURL(file).href,
      ],
      { maxBuffer: 64 * 1024 * 1024, timeout: 60_000 },
    );
    const match = stdout.match(/<pre id="result">([^<]*)<\/pre>/);
    if (!match) throw new Error("Chrome не повернув результат");
    const out = JSON.parse(decodeURIComponent(match[1]));
    if (out.error) throw new Error(out.error);
    return out;
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // Chrome на Windows ще тримає файли профілю — прибере система.
    }
  }
};
