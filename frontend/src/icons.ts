import {
  TrendingUp,
  X,
  Pin,
  ArrowUp,
  ArrowDown,
  Minus,
  createIcons,
} from 'lucide';

export { createIcons };

// Map of icon name → Lucide icon data for use with createIcons
export const appIcons = { TrendingUp, X, Pin, ArrowUp, ArrowDown, Minus };

/** Returns an inline SVG string for a given Lucide icon */
function svgStr(
  paths: string,
  size = 16,
  strokeWidth = 1.75,
  extraClass = '',
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="lucide ${extraClass}" aria-hidden="true">${paths}</svg>`;
}

// ── Icon strings ───────────────────────────────────────────

export const iconTrendingUp = svgStr(
  '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  18,
);

export const iconClose = svgStr(
  '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  14,
  2,
);

export const iconPin = (pinned: boolean) =>
  svgStr(
    '<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
    14,
    pinned ? 2.2 : 1.75,
    `pin-icon${pinned ? ' pinned-icon' : ''}`,
  );

export const iconArrowUp = svgStr(
  '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
  12,
  2.5,
  'trend-svg',
);

export const iconArrowDown = svgStr(
  '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
  12,
  2.5,
  'trend-svg',
);

export const iconMinus = svgStr(
  '<line x1="5" y1="12" x2="19" y2="12"/>',
  12,
  2,
  'trend-svg',
);
