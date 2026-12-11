export type Product = {
  name: string;
  expiryDate: string;
};

export type NotificationConfig = {
  today: string;
  warningDays: number;
};

// Calculate how many days remain until expiry
function daysBetween(today: string, expiryDate: string): number {
  const todayTime = Date.parse(`${today}T00:00:00Z`);
  const expiryTime = Date.parse(`${expiryDate}T00:00:00Z`);

  return Math.round(
    (expiryTime - todayTime) / (1000 * 60 * 60 * 24),
  );
}

// Create a notification for one product
export function getExpiryNotification(
  product: Product,
  config: NotificationConfig,
): string | null {
  const daysLeft = daysBetween(config.today, product.expiryDate);

  // Product has already expired
  if (daysLeft < 0) {
    return `${product.name} has expired.`;
  }

  // Product expires today
  if (daysLeft === 0) {
    return `${product.name} expires today!`;
  }

  // Product expires within the warning period (3 days)
  if (daysLeft <= config.warningDays) {
    return `${product.name} expires in ${daysLeft} days.`;
  }

  // No notification needed
  return null;
}

// Create notifications for all products
export function getExpiryNotifications(
  products: Product[],
  config: NotificationConfig,
): string[] {
  return products
    .map((product) => getExpiryNotification(product, config))
    .filter((message): message is string => message !== null);
}

// Check the expiry date boundaries
export function testExpiryBoundaries(): boolean {
  const config: NotificationConfig = {
    today: '2026-12-02',
    warningDays: 3,
  };

  const expired = getExpiryNotification(
    { name: 'Yoghurt', expiryDate: '2026-12-01' },
    config,
  );

  const today = getExpiryNotification(
    { name: 'Milk', expiryDate: '2026-12-02' },
    config,
  );

  const threeDays = getExpiryNotification(
    { name: 'Cheese', expiryDate: '2026-12-05' },
    config,
  );

  const fourDays = getExpiryNotification(
    { name: 'Rice', expiryDate: '2026-12-06' },
    config,
  );

  return (
    expired === 'Yoghurt has expired.' &&
    today === 'Milk expires today!' &&
    threeDays === 'Cheese expires in 3 days.' &&
    fourDays === null
  );
}

// Check the notification messages for multiple products
export function testDisplayedNotifications(): boolean {
  const config: NotificationConfig = {
    today: '2026-12-02',
    warningDays: 3,
  };

  const products: Product[] = [
    { name: 'Yoghurt', expiryDate: '2026-12-01' },
    { name: 'Milk', expiryDate: '2026-12-02' },
    { name: 'Cheese', expiryDate: '2026-12-05' },
    { name: 'Rice', expiryDate: '2026-12-06' },
  ];

  const notifications = getExpiryNotifications(products, config);

  return (
    notifications.length === 3 &&
    notifications.includes('Yoghurt has expired.') &&
    notifications.includes('Milk expires today!') &&
    notifications.includes('Cheese expires in 3 days.') &&
    !notifications.includes('Rice expires in 4 days.')
  );
}
