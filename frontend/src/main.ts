import { listen } from '@tauri-apps/api/event';
import { renderApp, showError, showLoading, updateRates, bindAppEvents } from './components/ui';
import { fetchExchangeRates, defaultBaseCurrency } from './services/exchangeService';
import type { BaseCurrency } from './types/currency';

let currentBase: BaseCurrency = defaultBaseCurrency;
let currentRates: import('./types/currency').ExchangeRates | null = null;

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
  // Apply jitter locally to simulate live trading
  const newData = { ...currentRates, rates: { ...currentRates.rates } };
  for (const key in newData.rates) {
    const jitter = (Math.random() - 0.5) * 0.0006;
    newData.rates[key] = Number(newData.rates[key]) + jitter;
  }
  currentRates = newData;
  updateRates(newData, true);
}

function setupEventBridge() {
  bindAppEvents(loadRates, (base) => {
    currentBase = base;
    loadRates();
  });

  listen('tray-toggle', () => {
    loadRates();
  });
}

function initialize() {
  renderApp();
  setupEventBridge();
  loadRates();
  
  // Real network fetch every 60 seconds
  setInterval(loadRates, 60000);
  // Live market tick every 0.5s (500ms)
  setInterval(tickMarket, 500);
}

initialize();
