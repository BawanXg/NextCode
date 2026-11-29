import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import { addDays, todayISO } from '../src/dates.js';
import { openDatabase } from '../src/db.js';

export const CONCURRENT_USERS = 50;
export const PRODUCT_COUNT = 100;
export const TARGET_MS = 2000;
export const TARGET_PERCENTILE = 0.95;

const MEDIAN = 0.5;
const EXPIRY_SPREAD_DAYS = 30;
const CATEGORIES = ['Dairy', 'Bakery', 'Fruit', 'Vegetables', 'Meat', 'Pantry'];

export interface TestServer {
  server: Server;
  baseUrl: string;
}

export async function startServer(clientDir?: string): Promise<TestServer> {
  const app = createApp({ db: openDatabase(':memory:'), clientDir });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return { server, baseUrl: `http://localhost:${port}` };
}

export async function createSession(baseUrl: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/auth/setup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'loadtest', password: 'load-test-password' }),
  });
  if (!res.ok) throw new Error(`Setup failed with status ${res.status}`);
  return res.headers.get('set-cookie')!.split(';')[0];
}

export async function seedProducts(baseUrl: string, cookie: string): Promise<void> {
  const today = todayISO();
  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const res = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        name: `Product ${i + 1}`,
        category: CATEGORIES[i % CATEGORIES.length],
        quantity: i + 1,
        expiryDate: addDays(today, (i % EXPIRY_SPREAD_DAYS) - 2),
      }),
    });
    if (!res.ok) throw new Error(`Seeding failed with status ${res.status}`);
  }
}

function findPercentile(sorted: number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1);
  return sorted[index];
}

export function reportDurations(title: string, setup: string[], durations: number[]): boolean {
  const sorted = [...durations].sort((a, b) => a - b);
  const p95 = findPercentile(sorted, TARGET_PERCENTILE);
  const passed = p95 <= TARGET_MS;
  console.log(title);
  for (const line of setup) console.log(`  ${line}`);
  console.log(`  Median:          ${findPercentile(sorted, MEDIAN).toFixed(1)} ms`);
  console.log(`  95th percentile: ${p95.toFixed(1)} ms (target ${TARGET_MS} ms)`);
  console.log(`  Slowest:         ${sorted[sorted.length - 1].toFixed(1)} ms`);
  console.log(`  Result:          ${passed ? 'PASS' : 'FAIL'}`);
  return passed;
}

export function exitWithResult(run: () => Promise<boolean>): void {
  run()
    .then((passed) => process.exit(passed ? 0 : 1))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
