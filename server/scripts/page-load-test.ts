import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer, { type Browser } from 'puppeteer';
import {
  CONCURRENT_USERS,
  createSession,
  exitWithResult,
  PRODUCT_COUNT,
  reportDurations,
  seedProducts,
  startServer,
} from './load-test-support.js';

const MEASURED_BROWSERS = 5;
const SIMULATED_USERS = CONCURRENT_USERS - MEASURED_BROWSERS;
const ROUNDS = 10;
const PAGE_TIMEOUT_MS = 30_000;
const ASSET_PATTERN = /(?:src|href)="(\/assets\/[^"]+)"/g;
const CLIENT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

async function timePageLoad(browser: Browser, baseUrl: string, cookie: string): Promise<number> {
  const context = await browser.createBrowserContext();
  try {
    const [name, value] = cookie.split('=');
    await context.setCookie({ name, value, domain: 'localhost', path: '/' });
    const page = await context.newPage();
    const start = performance.now();
    await page.goto(`${baseUrl}/inventory`);
    await page.waitForFunction(
      (count) => document.querySelector('.table-foot')?.textContent?.startsWith(`${count} products`),
      { timeout: PAGE_TIMEOUT_MS },
      PRODUCT_COUNT,
    );
    return performance.now() - start;
  } finally {
    await context.close();
  }
}

async function fetchOk(url: string, cookie: string): Promise<void> {
  const res = await fetch(url, { headers: { Cookie: cookie } });
  await res.arrayBuffer();
  if (!res.ok) throw new Error(`Request for ${url} failed with status ${res.status}`);
}

async function simulatePageLoad(baseUrl: string, cookie: string): Promise<void> {
  const res = await fetch(`${baseUrl}/inventory`, { headers: { Cookie: cookie } });
  const html = await res.text();
  const assets = [...html.matchAll(ASSET_PATTERN)].map((match) => `${baseUrl}${match[1]}`);
  const data = ['/api/auth/setup-status', '/api/auth/me', '/api/products/summary', '/api/products?status=all'];
  await Promise.all([...assets, ...data.map((url) => `${baseUrl}${url}`)].map((url) => fetchOk(url, cookie)));
}

async function runRound(browser: Browser, baseUrl: string, cookie: string): Promise<number[]> {
  const simulated = Array.from({ length: SIMULATED_USERS }, () => simulatePageLoad(baseUrl, cookie));
  const measured = Array.from({ length: MEASURED_BROWSERS }, () => timePageLoad(browser, baseUrl, cookie));
  const [durations] = await Promise.all([Promise.all(measured), Promise.all(simulated)]);
  return durations;
}

async function runPageLoadTest(): Promise<boolean> {
  if (!fs.existsSync(path.join(CLIENT_DIR, 'index.html'))) {
    throw new Error('The client is not built. Run "npm run build -w client" first.');
  }
  const { server, baseUrl } = await startServer(CLIENT_DIR);
  const browser = await puppeteer.launch();
  try {
    const cookie = await createSession(baseUrl);
    await seedProducts(baseUrl, cookie);
    const durations: number[] = [];
    for (let round = 0; round < ROUNDS; round++) {
      durations.push(...(await runRound(browser, baseUrl, cookie)));
    }
    return reportDurations(
      'NFR-01 page load test: /inventory in a real browser until all products are visible',
      [
        `Products: ${PRODUCT_COUNT}`,
        `Users:    ${CONCURRENT_USERS} concurrent per round (${MEASURED_BROWSERS} real browsers measured + ${SIMULATED_USERS} simulated users)`,
        `Rounds:   ${ROUNDS}, ${durations.length} measured page loads, empty browser cache each time`,
      ],
      durations,
    );
  } finally {
    await browser.close();
    server.close();
  }
}

exitWithResult(runPageLoadTest);
