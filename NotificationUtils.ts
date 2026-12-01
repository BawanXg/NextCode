type Product = {
  name: string;
  expiryDate: string;
};

export function getExpiryNotification(product: Product): string | null {
  const expiryDate = new Date(product.expiryDate);
  const today = new Date();

  today.setHours(0, 0, 0, 0);
  expiryDate.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil(
    (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysLeft < 0) {
    return `${product.name} has expired.`;
  }

  if (daysLeft === 0) {
    return `${product.name} expires today!`;
  }

  if (daysLeft <= 7) {
    return `${product.name} expires in ${daysLeft} days.`;
  }

  return null;
}

export function getExpiryNotifications(products: Product[]): string[] {
  return products
    .map(getExpiryNotification)
    .filter((message): message is string => message !== null);
}
