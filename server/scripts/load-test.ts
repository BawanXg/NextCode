import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import { addDays, todayISO } from '../src/dates.js';
import { openDatabase } from '../src/db.js';

const CONCURRENT_USERS = 50;
const ROUNDS = 10;
const PRODUCT_COUNT = 100;
const TARGET_MS = 2000;
const TARGET_PERCENTILE = 0.95;
const MEDIAN = 0.5;
const EXPIRY_SPREAD_DAYS = 30;

const CATEGORIES = ['Dairy', 'Bakery', 'Fruit', 'Vegetables', 'Meat', 'Pantry'];

async function startServer() {
  const app = createApp({ db: openDatabase(':memory:') });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return { server, baseUrl: `http://localhost:${port}` };
}

async function createSession(baseUrl: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/auth/setup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'loadtest', password: 'load-test-password' }),
  });
  if (!res.ok) throw new Error(`Setup failed with status ${res.status}`);
  return res.headers.get('set-cookie')!.split(';')[0];
}

async function seedProducts(baseUrl: string, cookie: string): Promise<void> {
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

async function timeRequest(url: string, cookie: string): Promise<number> {
  const start = performance.now();
  const res = await fetch(url, { headers: { Cookie: cookie } });
  await res.arrayBuffer();
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
  return performance.now() - start;
}

function findPercentile(sorted: number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1);
  return sorted[index];
}

async function runLoadTest(): Promise<boolean> {
  const { server, baseUrl } = await startServer();
  try {
    const cookie = await createSession(baseUrl);
    await seedProducts(baseUrl, cookie);

    const durations: number[] = [];
    for (let round = 0; round < ROUNDS; round++) {
      const batch = Array.from({ length: CONCURRENT_USERS }, () => timeRequest(`${baseUrl}/api/products`, cookie));
      durations.push(...(await Promise.all(batch)));
    }

    const sorted = [...durations].sort((a, b) => a - b);
    const p95 = findPercentile(sorted, TARGET_PERCENTILE);
    const passed = p95 <= TARGET_MS;

    console.log('NFR-01 inventory page load test');
    console.log(`  Products in inventory: ${PRODUCT_COUNT}`);
    console.log(`  Concurrent users:      ${CONCURRENT_USERS} x ${ROUNDS} rounds (${durations.length} requests)`);
    console.log(`  Median response:       ${findPercentile(sorted, MEDIAN).toFixed(1)} ms`);
    console.log(`  95th percentile:       ${p95.toFixed(1)} ms (target ${TARGET_MS} ms)`);
    console.log(`  Slowest response:      ${sorted[sorted.length - 1].toFixed(1)} ms`);
    console.log(`  Result:                ${passed ? 'PASS' : 'FAIL'}`);
    return passed;
  } finally {
    server.close();
  }
}

runLoadTest()
  .then((passed) => process.exit(passed ? 0 : 1))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
