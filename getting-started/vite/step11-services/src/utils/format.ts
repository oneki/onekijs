// Formats a price in dollars with the conventions of the locale: $799.00 in English, 799,00 $US in French
export function formatPrice(price: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(price);
}
