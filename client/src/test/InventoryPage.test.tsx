import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InventoryPage } from '../pages/InventoryPage';

afterEach(() => vi.unstubAllGlobals());

describe('InventoryPage', () => {
  it('clears the search while preserving the selected expiry filter', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async () =>
        new Response(
          JSON.stringify({ products: [], warningDays: 3 }),
          { status: 200 },
        ),
      ),
    );

    const shell = {
      summary: null,
      summaryError: null,
      refreshSummary: () => {},
    };

    const router = createMemoryRouter(
      [
        {
          element: <Outlet context={shell} />,
          children: [
            { path: '/inventory', element: <InventoryPage /> },
          ],
        },
      ],
      {
        initialEntries: ['/inventory?status=expiring&q=Milk'],
      },
    );

    render(<RouterProvider router={router} />);

    expect(screen.getByLabelText('Search products')).toHaveValue('Milk');

    await userEvent.click(
      screen.getByRole('button', { name: 'Clear search' }),
    );

    expect(screen.getByLabelText('Search products')).toHaveValue('');
    expect(
      screen.queryByRole('button', { name: 'Clear search' }),
    ).not.toBeInTheDocument();

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.search);
      expect(params.has('q')).toBe(false);
      expect(params.get('status')).toBe('expiring');
    });
  });
});