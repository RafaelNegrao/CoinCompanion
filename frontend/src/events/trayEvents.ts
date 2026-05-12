const eventTarget = new EventTarget();

export type AppEvent = 'refresh' | 'base-change' | 'amount-change';

export function onAppEvent(type: AppEvent, listener: EventListenerOrEventListenerObject) {
  eventTarget.addEventListener(type, listener);
}

export function emitAppEvent(type: AppEvent, detail?: unknown) {
  eventTarget.dispatchEvent(new CustomEvent(type, { detail }));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'decimal',
    maximumFractionDigits: 5,
    minimumFractionDigits: 5
  }).format(value);
}
