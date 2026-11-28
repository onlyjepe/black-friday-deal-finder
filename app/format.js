// Small formatting helpers for DealHound. No dependencies, no network.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// "Nov 28, 2026, 1:30 AM UTC"
export const checkedAt = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }) + ' UTC';

export const VERDICTS = {
  low: { label: 'All-time low', hint: 'The lowest price the source has seen for this product.' },
  strong: { label: 'Strong deal', hint: 'A deep cut on a real list price, or within a few dollars of the low.' },
  good: { label: 'Good deal', hint: 'A solid discount, worth buying if you want the product.' },
  routine: { label: 'Routine sale', hint: 'A real discount, but small or already seen before.' },
};

export const verdictRank = { low: 0, strong: 1, good: 2, routine: 3 };
