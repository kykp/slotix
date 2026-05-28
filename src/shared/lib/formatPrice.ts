interface FormatPriceOptions {
  currency?: string;
  locale?: string;
}

export const formatPrice = (amount: number, options: FormatPriceOptions = {}): string => {
  const { currency = 'RUB', locale = 'ru-RU' } = options;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};
