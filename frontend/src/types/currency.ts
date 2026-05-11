export type BaseCurrency = 'USD' | 'EUR' | 'GBP' | 'BRL';

export interface ExchangeRates {
  base: string;
  date: string;
  rates: Record<string, number>;
}
