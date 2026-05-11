const eventTarget = new EventTarget();

export type AppEvent = 'refresh' | 'base-change';

export function onAppEvent(type: AppEvent, listener: EventListenerOrEventListenerObject) {
  eventTarget.addEventListener(type, listener);
}

export function emitAppEvent(type: AppEvent, detail?: unknown) {
  eventTarget.dispatchEvent(new CustomEvent(type, { detail }));
}

export function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 4,
    minimumFractionDigits: 2
  }).format(value);
}
