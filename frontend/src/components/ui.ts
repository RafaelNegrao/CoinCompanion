import type { BaseCurrency, ExchangeRates } from '../types/currency';
import { emitAppEvent, onAppEvent, formatCurrency } from '../events/trayEvents';
import { baseOptions, getVisibleTargets, defaultBaseCurrency } from '../services/exchangeService';
import { iconTrendingUp, iconClose, iconArrowUp, iconArrowDown, iconMinus } from '../icons';

export type { AppEvent } from '../events/trayEvents';

// ── Currency metadata ──────────────────────────────────────────────────────────

const CURRENCY_META: Record<string, { flag: string; name: string }> = {
  USD: { flag: '🇺🇸', name: 'US Dollar' },
  EUR: { flag: '🇪🇺', name: 'Euro' },
  GBP: { flag: '🇬🇧', name: 'British Pound' },
  BRL: { flag: '🇧🇷', name: 'Brazilian Real' },
  JPY: { flag: '🇯🇵', name: 'Japanese Yen' },
  AUD: { flag: '🇦🇺', name: 'Australian Dollar' },
  CAD: { flag: '🇨🇦', name: 'Canadian Dollar' },
  CHF: { flag: '🇨🇭', name: 'Swiss Franc' },
  MXN: { flag: '🇲🇽', name: 'Mexican Peso' },
  CNY: { flag: '🇨🇳', name: 'Chinese Yuan' },
};

function getMeta(code: string) {
  return CURRENCY_META[code] ?? { flag: code, name: code };
}

// ── DOM helpers ────────────────────────────────────────────────────────────────

function getElement<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

// ── Header markup ──────────────────────────────────────────────────────────────

const headerMarkup = `
  <div class="panel-header">
    <div class="header-left">
      <div class="header-icon">${iconTrendingUp}</div>
      <div class="header-text">
        <h1>Currency Rates</h1>
        <p class="subtitle">Live exchange quotes</p>
      </div>
    </div>
    <div class="header-actions">
      <button id="close-button" class="icon-button" title="Close window">${iconClose}</button>
    </div>
  </div>
`;

// ── Component builders ─────────────────────────────────────────────────────────

function buildBaseSelect(currentBase: BaseCurrency): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'field-group';
  wrapper.innerHTML = '<span class="field-label">Base currency</span>';

  const row = document.createElement('div');
  row.className = 'controls-row';

  const select = document.createElement('select');
  select.id = 'base-select';

  baseOptions.forEach((currency) => {
    const { flag, name } = getMeta(currency);
    const option = document.createElement('option');
    option.value = currency;
    option.textContent = `${flag}  ${currency} — ${name}`;
    option.selected = currency === currentBase;
    select.appendChild(option);
  });

  select.addEventListener('change', () => emitAppEvent('base-change', select.value));

  const amountInput = document.createElement('input');
  amountInput.id = 'amount-input';
  amountInput.type = 'number';
  amountInput.min = '0';
  amountInput.step = 'any';
  amountInput.value = '1';
  amountInput.placeholder = '1';
  amountInput.addEventListener('input', () => {
    const parsed = parseFloat(amountInput.value);
    currentAmount = isNaN(parsed) || parsed <= 0 ? 1 : parsed;
    emitAppEvent('amount-change', currentAmount);
  });

  row.appendChild(select);
  row.appendChild(amountInput);
  wrapper.appendChild(row);
  return wrapper;
}

let previousRates: Record<string, number> = {};
let currentAmount = 1;

function buildRateItem(currency: string, base: string, value: number, previousValue?: number): HTMLElement {
  const { flag, name } = getMeta(currency);
  const item = document.createElement('div');
  item.className = 'rate-item';
  item.id = `rate-${currency}`;

  let trendSvg = iconMinus;
  let trendClass = 'trend-flat';
  
  if (previousValue !== undefined) {
    if (value > previousValue) {
      trendSvg = iconArrowUp;
      trendClass = 'trend-up';
    } else if (value < previousValue) {
      trendSvg = iconArrowDown;
      trendClass = 'trend-down';
    }
  }

  item.innerHTML = `
    <div class="rate-label">
      <span class="rate-flag">${flag}</span>
      <div class="rate-info">
        <span class="rate-code">${currency}</span>
      </div>
    </div>
    <div class="rate-value-container">
      <span class="rate-value">${flag} ${formatCurrency(value * currentAmount)}</span>
      <span class="rate-trend ${trendClass}">${trendSvg}</span>
    </div>
  `;

  return item;
}

function buildRateList(rates: ExchangeRates): HTMLElement {
  const list = document.createElement('div');
  list.className = 'rate-list';

  getVisibleTargets(rates.base as BaseCurrency).forEach((currency) => {
    const value = rates.rates[currency] ?? 0;
    const cacheKey = `${rates.base}-${currency}`;
    const prevValue = previousRates[cacheKey];
    
    list.appendChild(buildRateItem(currency, rates.base, value, prevValue));
    previousRates[cacheKey] = value;
  });

  return list;
}

// ── Public API ─────────────────────────────────────────────────────────────────

export function renderApp(): void {
  const appRoot = document.getElementById('app') as HTMLDivElement;

  const shell = document.createElement('div');
  shell.className = 'app-shell';
  shell.innerHTML = `
    ${headerMarkup}
    <div id="controls" class="controls"></div>
    <div id="status" class="status"></div>
    <div id="rates" class="rates"></div>
  `;

  appRoot.replaceChildren(shell);

  const controls = getElement<HTMLElement>('controls');
  controls.appendChild(buildBaseSelect(defaultBaseCurrency));

  const closeBtn = getElement('close-button');
  closeBtn.addEventListener('click', async () => {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('close_window');
    } catch (e) {
      console.error('Failed to hide window:', e);
    }
  });
}

export function showLoading(): void {
  getElement('status').innerHTML = '<div class="status-badge loading">Loading latest rates…</div>';
  getElement('rates').innerHTML = '';
}

export function showError(message: string): void {
  getElement('status').innerHTML = `<div class="status-badge error"><span class="error-icon">!</span> ${message}</div>`;
  getElement('rates').innerHTML = '';
}

export function updateRates(rates: ExchangeRates, isTick = false): void {
  if (!isTick) {
    const updatedAt = new Date(rates.date).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric',
    });

    getElement('status').innerHTML = `
      <div class="status-row">
        <span>Last updated</span>
        <strong>${updatedAt}</strong>
      </div>
    `;
  }

  const ratesEl = getElement('rates');
  
  // First time or base changed: full render
  if (ratesEl.childElementCount === 0 || ratesEl.dataset.base !== rates.base) {
    ratesEl.dataset.base = rates.base;
    ratesEl.replaceChildren(buildRateList(rates));
    return;
  }

  // Live tick: update values and arrows without recreating DOM elements
  getVisibleTargets(rates.base as BaseCurrency).forEach((currency) => {
    const value = rates.rates[currency] ?? 0;
    const cacheKey = `${rates.base}-${currency}`;
    const prevValue = previousRates[cacheKey];
    
    const item = document.getElementById(`rate-${currency}`);
    if (item) {
      const valueEl = item.querySelector('.rate-value');
      const trendEl = item.querySelector('.rate-trend');
      
      if (valueEl) valueEl.textContent = `${getMeta(currency).flag} ${formatCurrency(value * currentAmount)}`;
      
      if (trendEl && prevValue !== undefined && value !== prevValue) {
        if (value > prevValue) {
          trendEl.innerHTML = iconArrowUp;
          trendEl.className = 'rate-trend trend-up';
        } else {
          trendEl.innerHTML = iconArrowDown;
          trendEl.className = 'rate-trend trend-down';
        }
      }
    }
    previousRates[cacheKey] = value;
  });
}

export function bindAppEvents(
  onRefresh: () => void,
  onBaseChange: (base: BaseCurrency) => void,
  onAmountChange: (amount: number) => void,
): void {
  onAppEvent('refresh', onRefresh);
  onAppEvent('base-change', (event) => {
    const base = (event as CustomEvent<string>).detail as BaseCurrency;
    onBaseChange(base);
  });
  onAppEvent('amount-change', (event) => {
    const amount = (event as CustomEvent<number>).detail;
    onAmountChange(amount);
  });
}

