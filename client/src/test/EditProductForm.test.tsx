import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EditProductForm } from '../components/EditProductForm';
import type { Product } from '../types';

const TODAY = '2026-11-14';
const PAST_DATE_WARNING = 'This date has already passed, so the product will be listed as expired.';

function renderForm(overrides: Partial<Product> = {}) {
  const product: Product = {
    id: 1,
    name: 'Milk',
    category: 'Dairy',
    quantity: 10,
    unit: 'L',
    expiryDate: '2026-11-20',
    daysLeft: 6,
    status: 'fresh',
    createdAt: '2026-11-01 09:00:00',
    updatedAt: '2026-11-01 09:00:00',
    ...overrides,
  };
  const shell = { summary: null, summaryError: null, refreshSummary: () => {} };
  const router = createMemoryRouter([
    {
      element: <Outlet context={shell} />,
      children: [{ path: '/', element: <EditProductForm product={product} onCancel={() => {}} onSaved={() => {}} /> }],
    },
  ]);
  render(<RouterProvider router={router} />);
}

async function changeUseByDate(date: string) {
  const input = screen.getByLabelText('Use-by date');
  await userEvent.clear(input);
  await userEvent.type(input, date);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${TODAY}T12:00:00`));
});

afterEach(() => vi.useRealTimers());

describe('EditProductForm', () => {
  it('US-03 warns when the use-by date is changed to a date that has passed', async () => {
    renderForm();
    expect(
      screen.queryByText(PAST_DATE_WARNING),
    ).not.toBeInTheDocument();

    await changeUseByDate('2026-11-13');
    expect(screen.getByText(PAST_DATE_WARNING)).toBeInTheDocument();

    await changeUseByDate(TODAY);
    expect(
      screen.queryByText(PAST_DATE_WARNING),
    ).not.toBeInTheDocument();
  });

  it('does not warn about the saved date of a product that has already expired', () => {
    renderForm({
      expiryDate: '2026-11-10',
      daysLeft: -4,
      status: 'expired',
    });

    expect(
      screen.queryByText(PAST_DATE_WARNING),
    ).not.toBeInTheDocument();
  });

  it('clears the past-date warning when a future shortcut is selected', async () => {
    renderForm();

    await changeUseByDate('2026-11-13');
    expect(screen.getByText(PAST_DATE_WARNING)).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Tomorrow' }),
    );

    expect(screen.getByLabelText('Use-by date')).toHaveValue(
      '2026-11-15',
    );
    expect(
      screen.queryByText(PAST_DATE_WARNING),
    ).not.toBeInTheDocument();
  });

  it('warns when an expired product gets a different past date, but not when its saved date is restored', async () => {
    renderForm({ expiryDate: '2026-11-10', daysLeft: -4, status: 'expired' });

    await changeUseByDate('2026-11-09');
    expect(screen.getByText(PAST_DATE_WARNING)).toBeInTheDocument();

    await changeUseByDate('2026-11-10');
    expect(screen.queryByText(PAST_DATE_WARNING)).not.toBeInTheDocument();
  });

  it('does not warn while the use-by date field is empty', async () => {
    renderForm();

    await changeUseByDate('2026-11-13');
    await userEvent.clear(screen.getByLabelText('Use-by date'));
    expect(screen.queryByText(PAST_DATE_WARNING)).not.toBeInTheDocument();
  });

});
