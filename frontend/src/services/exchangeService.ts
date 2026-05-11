import type { BaseCurrency, ExchangeRates } from '../types/currency';

// Frankfurter is a free, open-source API with no key required.
// Docs: https://www.frankfurter.dev/
const API_BASE = 'https://api.frankfurter.dev/v1';

export const baseOptions: BaseCurrency[] = ['USD', 'EUR', 'GBP', 'BRL'];
export const defaultBaseCurrency: BaseCurrency = 'USD';

const ALL_TARGETS = ['USD', 'EUR', 'GBP', 'BRL', 'JPY', 'AUD', 'CAD', 'CHF', 'MXN', 'CNY'] as const;

/** Returns the display targets — every currency except the current base. */
export function getVisibleTargets(base: BaseCurrency): string[] {
  return ALL_TARGETS.filter((c) => c !== base);
}

/** Fetches the latest exchange rates from the Frankfurter API. */
export async function fetchExchangeRates(base: BaseCurrency): Promise<ExchangeRates> {
  const targets = getVisibleTargets(base).join(',');
  const url = `${API_BASE}/latest?base=${base}&to=${targets}`;

  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`API error ${response.status}: could not retrieve exchange rates.`);
  }

  const payload = await response.json();

  // Frankfurter returns: { amount, base, date, rates: { EUR: 0.85, ... } }
  if (!payload || !payload.rates) {
    throw new Error('Unexpected response format from the exchange API.');
  }

  return {
    base: payload.base ?? base,
    date: payload.date ?? new Date().toISOString().slice(0, 10),
    rates: payload.rates as Record<string, number>,
  };
}
