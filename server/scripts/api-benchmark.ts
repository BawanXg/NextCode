import {
  CONCURRENT_USERS,
  createSession,
  exitWithResult,
  PRODUCT_COUNT,
  reportDurations,
  seedProducts,
  startServer,
} from './load-test-support.js';

const ROUNDS = 10;

async function timeRequest(url: string, cookie: string): Promise<number> {
  const start = performance.now();
  const res = await fetch(url, { headers: { Cookie: cookie } });
  await res.arrayBuffer();
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
  return performance.now() - start;
}

async function runApiBenchmark(): Promise<boolean> {
  const { server, baseUrl } = await startServer();
  try {
    const cookie = await createSession(baseUrl);
    await seedProducts(baseUrl, cookie);
    const durations: number[] = [];
    for (let round = 0; round < ROUNDS; round++) {
      const batch = Array.from({ length: CONCURRENT_USERS }, () => timeRequest(`${baseUrl}/api/products`, cookie));
      durations.push(...(await Promise.all(batch)));
    }
    return reportDurations(
      'API benchmark: GET /api/products (server time only, not the rendered page)',
      [`Products: ${PRODUCT_COUNT}`, `Requests: ${CONCURRENT_USERS} concurrent x ${ROUNDS} rounds = ${durations.length}`],
      durations,
    );
  } finally {
    server.close();
  }
}

exitWithResult(runApiBenchmark);
