import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EditProductForm } from '../components/EditProductForm';
import type { Product } from '../types';

vi.mock('../shell', () => ({
  useShell: () => ({ summary: null }),
}));

vi.mock('../format', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../format')>();

  return {
    ...actual,
    todayISO: () => '2026-12-01',
  };
});

afterEach(() => vi.unstubAllGlobals());

const product: Product = {
  id: 1,
  name: 'Milk',
  category: 'Dairy',
  quantity: 10,
  unit: 'items',
  expiryDate: '2026-12-10',
  daysLeft: 9,
  status: 'fresh',
  createdAt: '2026-12-01 09:00:00',
  updatedAt: '2026-12-01 09:00:00',
};

describe('EditProductForm quick dates', () => {
  it.each([
    ['Today', '2026-12-01'],
    ['Tomorrow', '2026-12-02'],
    ['+3 days', '2026-12-04'],
    ['+1 week', '2026-12-08'],
    ['+2 weeks', '2026-12-15'],
    ['+1 month', '2026-12-31'],
  ])('sets %s without submitting the form', async (label, expectedDate) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(
      <EditProductForm
        product={product}
        onCancel={() => {}}
        onSaved={() => {}}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: label }));

    expect(screen.getByLabelText('Use-by date')).toHaveValue(expectedDate);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('saves the selected quick date through the existing update request', async () => {
    const updatedProduct = {
      ...product,
      expiryDate: '2026-12-04',
    };

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ product: updatedProduct }),
        { status: 200 },
      ),
    );

    vi.stubGlobal('fetch', fetchMock);
    const onSaved = vi.fn();

    render(
      <EditProductForm
        product={product}
        onCancel={() => {}}
        onSaved={onSaved}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', { name: '+3 days' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Save changes' }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toBe('/api/products/1');
    expect(options.method).toBe('PATCH');
    expect(JSON.parse(options.body)).toMatchObject({
      name: 'Milk',
      expiryDate: '2026-12-04',
    });

    expect(onSaved).toHaveBeenCalledWith(updatedProduct);
  });
});
