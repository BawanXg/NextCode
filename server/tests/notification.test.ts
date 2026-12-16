import { describe, expect, it } from 'vitest';
import {
  getExpiryNotification,
  getExpiryNotifications,
  type NotificationConfig,
  type Product,
} from '../../NotificationUtils';

const baseConfig: NotificationConfig = {
  today: '2026-12-02',
  warningDays: 3,
};

describe('getExpiryNotification', () => {
  it.each([
    ['Yoghurt', '2026-12-01', 'Yoghurt has expired.'],
    ['Milk', '2026-12-02', 'Milk expires today!'],
    ['Bread', '2026-12-03', 'Bread expires in 1 days.'],
    ['Cheese', '2026-12-05', 'Cheese expires in 3 days.'],
    ['Rice', '2026-12-06', null],
  ])(
    'returns expected notification for %s expiring on %s',
    (name, expiryDate, expected) => {
      const product: Product = { name, expiryDate };
      expect(getExpiryNotification(product, baseConfig)).toBe(expected);
    },
  );

  it('returns null when expiryDate is invalid', () => {
    const product: Product = { name: 'Juice', expiryDate: 'not-a-date' };
    expect(getExpiryNotification(product, baseConfig)).toBeNull();
  });

  it('returns only urgent notifications when warningDays is 0', () => {
    const zeroConfig: NotificationConfig = {
      today: '2026-12-02',
      warningDays: 0,
    };

    expect(
      getExpiryNotification({ name: 'Butter', expiryDate: '2026-12-03' }, zeroConfig),
    ).toBeNull();
    expect(
      getExpiryNotification({ name: 'Milk', expiryDate: '2026-12-02' }, zeroConfig),
    ).toBe('Milk expires today!');
  });
});

describe('getExpiryNotifications', () => {
  it('filters out products outside the warning period', () => {
    const products: Product[] = [
      { name: 'Yoghurt', expiryDate: '2026-12-01' },
      { name: 'Milk', expiryDate: '2026-12-02' },
      { name: 'Cheese', expiryDate: '2026-12-05' },
      { name: 'Rice', expiryDate: '2026-12-06' },
    ];

    expect(getExpiryNotifications(products, baseConfig)).toEqual([
      'Yoghurt has expired.',
      'Milk expires today!',
      'Cheese expires in 3 days.',
    ]);
  });

  it('returns an empty array when given no products', () => {
    expect(getExpiryNotifications([], baseConfig)).toEqual([]);
  });
});
