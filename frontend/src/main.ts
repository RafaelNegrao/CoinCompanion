import { listen } from '@tauri-apps/api/event';
import { renderApp, showError, showLoading, updateRates, bindAppEvents } from './components/ui';
import { fetchExchangeRates, defaultBaseCurrency } from './services/exchangeService';
import type { BaseCurrency } from './types/currency';

// ── State ─────────────────────────────────────────────────────────────────────

let currentBase: BaseCurrency = defaultBaseCurrency;
let currentRates: import('./types/currency').ExchangeRates | null = null;
let currentAmount = 1;

// ── Market ────────────────────────────────────────────────────────────────────

async function loadRates() {
  try {
    showLoading();
    const data = await fetchExchangeRates(currentBase);
    currentRates = data;
    updateRates(data);
  } catch (error) {
    showError(error instanceof Error ? error.message : 'Unable to refresh currency valuations.');
  }
}

function tickMarket() {
  if (!currentRates) return;
  const newData = { ...currentRates, rates: { ...currentRates.rates } };
  for (const key in newData.rates) {
    const jitter = (Math.random() - 0.5) * 0.0006;
    newData.rates[key] = Number(newData.rates[key]) + jitter;
  }
  currentRates = newData;
  updateRates(newData, true);
}

// ── Event bridge ──────────────────────────────────────────────────────────────

function setupEventBridge() {
  bindAppEvents(
    loadRates,
    (base) => { currentBase = base; loadRates(); },
    (amount) => {
      currentAmount = amount;
      if (currentRates) updateRates(currentRates, true);
    },
  );

  listen('tray-toggle', () => { loadRates(); });
}

// ── Init ──────────────────────────────────────────────────────────────────────

function initialize() {
  renderApp();
  setupEventBridge();
  loadRates();

  setInterval(loadRates, 60_000);
  setInterval(tickMarket, 500);
}

initialize();
