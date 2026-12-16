import { beforeEach, describe, expect, it } from 'vitest';
import { product, setup } from './helpers.js';

const WARNING_DATES = [
  ['expired yesterday', '2026-11-13', 'expired'],
  ['expires today', '2026-11-14', 'expiring'],
  ['expires in three days', '2026-11-17', 'expiring'],
];

describe('US-04b out-of-stock products leave the warnings (#34)', () => {
  let admin: Awaited<ReturnType<typeof setup>>['admin'];

  beforeEach(async () => {
    admin = (await setup()).admin;
  });

  async function addWithStock(expiryDate: string, quantity: number) {
    const res = await admin.post('/api/products').send(product({ expiryDate, quantity: 5 })).expect(201);
    const { id } = res.body.product;
    await admin.post(`/api/products/${id}/quantity`).send({ quantity, reason: 'discarded' }).expect(200);
  }

  it.each(WARNING_DATES)('hides a product with 0 items that %s', async (_label, expiryDate, status) => {
    await addWithStock(expiryDate, 0);
    const res = await admin.get(`/api/products?status=${status}`).expect(200);
    expect(res.body.products).toEqual([]);
  });

  it.each(WARNING_DATES)('still warns about the last item when it %s', async (_label, expiryDate, status) => {
    await addWithStock(expiryDate, 1);
    const res = await admin.get(`/api/products?status=${status}`).expect(200);
    expect(res.body.products).toHaveLength(1);
  });

  it('does not count a product with 0 items on the Today page', async () => {
    await addWithStock('2026-11-14', 0);
    const { body } = await admin.get('/api/products/summary').expect(200);
    expect(body.counts).toMatchObject({ total: 1, expired: 0, expiring: 0 });
    expect(body.attention).toEqual([]);
    expect(body.upcoming[0]).toEqual({ date: '2026-11-14', count: 0 });
  });

  it('leaves a product with 0 items out of the expiry report', async () => {
    await addWithStock('2026-11-14', 0);
    const { body } = await admin.get('/api/reports/expiry').expect(200);
    expect(body.items).toEqual([]);
    expect(body.totals).toEqual({ expired: 0, expiring: 0 });
  });

  it('keeps a product with 0 items in the full inventory', async () => {
    await addWithStock('2026-11-14', 0);
    const { body } = await admin.get('/api/products').expect(200);
    expect(body.products).toHaveLength(1);
  });
});
