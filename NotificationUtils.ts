type Product = {
  name: string;
  expiryDate: string;
};

// Default warning window: 3 days
const WARNING_WINDOW_DAYS = 3;

export function getExpiryNotification(product: Product): string | null {
  const expiryDate = new Date(product.expiryDate);
  const today = new Date();

  today.setHours(0, 0, 0, 0);
  expiryDate.setHours(0, 0, 0, 0);

  const daysLeft = Math.round(
    (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  // Product has already expired
  if (daysLeft < 0) {
    return `${product.name} has expired.`;
  }

  // Product expires today
  if (daysLeft === 0) {
    return `${product.name} expires today!`;
  }

  // Product expires within the configured warning window (3 days)
  if (daysLeft <= WARNING_WINDOW_DAYS) {
    return `${product.name} expires in ${daysLeft} days.`;
  }

  // No notification needed yet
  return null;
}

export function getExpiryNotifications(products: Product[]): string[] {
  return products
    .map(getExpiryNotification)
    .filter((message): message is string => message !== null);
}
