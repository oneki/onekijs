#!/usr/bin/env node
/**
 * Runs the live examples (```tsx live code fences) of Markdown pages in a headless Chromium, with the real
 * runtime of the playground, and reports the examples that fail to compile or to render.
 *
 *   node scripts/check-examples.mjs ui/components/table.md [more files or directories]
 *
 * Options:
 *   --screenshots <dir>   saves a screenshot of every example (<page>-<index>.png)
 *   --themes a,b          the themes to test (default: clarity)
 *   --wait <ms>           time given to an example after its first render (default: 800), for remote data
 *
 * The Oneki packages must be built (`npm run build` at the root of the repository). Chromium is the one of
 * Playwright: set CHROMIUM_PATH, or install it with `npx playwright-core install chromium-headless-shell`.
 */
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import * as esbuild from 'esbuild';
import { chromium } from 'playwright-core';
import { checkPackagesBuilt, esbuildOptions, frameHtml } from '../plugins/playground-esbuild.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  const value = args[index + 1];
  args.splice(index, 2);
  return value;
};
const screenshots = option('--screenshots');
const themes = option('--themes', 'clarity').split(',');
const wait = Number(option('--wait', '800'));

const collectFiles = (target) => {
  const stat = fs.statSync(target);
  if (stat.isFile()) return target.endsWith('.md') || target.endsWith('.mdx') ? [target] : [];
  return fs.readdirSync(target).flatMap((name) => collectFiles(path.join(target, name)));
};
const files = args.flatMap(collectFiles);
if (files.length === 0) {
  console.error('Usage: node scripts/check-examples.mjs <file.md | directory>...');
  process.exit(2);
}

/** The live examples of a page, with the line of their code fence */
const extractExamples = (file) => {
  const examples = [];
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(/^(\s*)(`{3,})(tsx|jsx)\s+(.*\blive\b.*)$/);
    if (!open) continue;
    const fence = open[2];
    const code = [];
    let j = i + 1;
    while (j < lines.length && lines[j].trim() !== fence) code.push(lines[j++]);
    examples.push({ line: i + 1, code: code.join('\n'), meta: open[4] });
    i = j;
  }
  return examples;
};

const findChromium = () => {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const cache = path.join(os.homedir(), '.cache/ms-playwright');
  const candidates = fs.existsSync(cache)
    ? fs
        .readdirSync(cache)
        .filter((d) => d.startsWith('chromium_headless_shell-'))
        .sort()
        .reverse()
        .map((d) => path.join(cache, d, 'chrome-headless-shell-linux64/chrome-headless-shell'))
        .filter((p) => fs.existsSync(p))
    : [];
  return candidates[0]; // undefined: Playwright uses its own browser
};

checkPackagesBuilt();

// Bundle the runtime in a private directory: several checks can run at the same time
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'oneki-examples-'));
const outdir = path.join(root, 'playground');
await esbuild.build({ ...esbuildOptions({ outdir, dev: true }), sourcemap: false, logLevel: 'error' });
fs.writeFileSync(path.join(outdir, 'frame.html'), frameHtml('/'));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const frameUrl = `http://127.0.0.1:${server.address().port}/playground/frame.html`;

const browser = await chromium.launch({ executablePath: findChromium() });
if (screenshots) fs.mkdirSync(screenshots, { recursive: true });

let failures = 0;
let warnings = 0;
for (const file of files) {
  const examples = extractExamples(file);
  for (const [index, example] of examples.entries()) {
    for (const theme of themes) {
      const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
      const errors = [];
      const consoleErrors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', async (m) => {
        if (m.type() !== 'error') return;
        // React formats its warnings with %s placeholders
        const values = await Promise.all(m.args().slice(1).map((a) => a.jsonValue().catch(() => '?')));
        let i = 0;
        consoleErrors.push(m.text().split('\n')[0].replace(/%[sdo]/g, () => String(values[i++] ?? '')));
      });
      await page.exposeFunction('__onMessage', (data) => {
        if (data.type === 'error') errors.push(data.message);
      });
      await page.addInitScript(() => {
        window.__status = 'loading';
        window.addEventListener('message', (e) => {
          if (e.data?.source !== 'oneki-playground') return;
          if (e.data.type === 'ready') window.__status = 'ready';
          if (e.data.type === 'rendered') window.__status = 'rendered';
          if (e.data.type === 'error') window.__status = 'error';
          window.__onMessage(e.data);
        });
      });
      await page.goto(frameUrl);
      await page.waitForFunction(() => window.__status === 'ready', null, { timeout: 15000 });
      await page.evaluate(
        ({ code, theme }) => window.postMessage({ source: 'oneki-playground-host', type: 'render', code, theme }, '*'),
        { code: example.code, theme },
      );
      try {
        await page.waitForFunction(() => window.__status !== 'ready', null, { timeout: 10000 });
      } catch {
        errors.push('The example did not render within 10 seconds');
      }
      await page.waitForTimeout(wait);
      const label = `${file}:${example.line}${themes.length > 1 ? ` [${theme}]` : ''}`;
      if (errors.length > 0) {
        failures++;
        console.log(`✗ ${label}\n    ${[...new Set(errors)].join('\n    ')}`);
      } else {
        const text = await page.evaluate(() => document.getElementById('root')?.innerText.replace(/\s+/g, ' ').trim());
        if (!text) {
          warnings++;
          console.log(`! ${label} renders no text`);
        } else {
          console.log(`✓ ${label}  ${text.slice(0, 80)}`);
        }
      }
      // React warnings (unknown props, missing keys, ...) of the example
      const reactWarnings = [...new Set(consoleErrors.filter((t) => !errors.some((e) => t.includes(e))))];
      if (reactWarnings.length > 0) {
        warnings++;
        console.log(`    console: ${reactWarnings.map((t) => t.slice(0, 240)).join('\n    console: ')}`);
      }
      if (screenshots) {
        const name = `${path.basename(file).replace(/\.mdx?$/, '')}-${index + 1}${themes.length > 1 ? `-${theme}` : ''}.png`;
        await page.screenshot({ path: path.join(screenshots, name), fullPage: true });
      }
      await page.close();
    }
  }
}

await browser.close();
server.close();
fs.rmSync(root, { recursive: true, force: true });
console.log(`\n${failures} failing example(s), ${warnings} warning(s)`);
process.exit(failures > 0 ? 1 : 0);
