// HTML for DealHound's pages, built from the deal data. Every value is escaped
// before it goes into the page. Prices are shown from the data; the discount is
// computed from the two prices so the numbers always add up.

import { escape, usd, percentOff, saved, checkedAt, VERDICTS } from './format.js';

function priceLine(d) {
  const per = d.per ? ` <span class="per">/${escape(d.per)}</span>` : '';
  return `<p class="price">${usd(d.price)}${per} <s>${usd(d.was)}${per}</s></p>`;
}

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

function alsoText(d) {
  if (!d.also || d.also.length === 0) return '';
  const byPrice = new Map();
  for (const a of d.also) {
    if (!byPrice.has(a.price)) byPrice.set(a.price, []);
    byPrice.get(a.price).push(a.store);
  }
  return [...byPrice.entries()]
    .map(([price, stores]) => `${usd(price)} at ${stores.map(escape).join(' and ')}`)
    .join(' &middot; ');
}

function alsoLine(d) {
  const text = alsoText(d);
  return text === '' ? '' : `<p class="also">Also ${text}</p>`;
}

export function card(d) {
  return `<article class="deal" id="deal-${escape(d.id)}">
  <div class="deal-top">
    <span class="off">${percentOff(d)}% off</span>
    ${verdictBadge(d)}
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  ${priceLine(d)}
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="note">${escape(d.note)}</p>
  ${alsoLine(d)}
  <p class="checked">Checked ${checkedAt(d.checked)} &middot; ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function rows(list) {
  if (list.length === 0) {
    return '<p class="empty">No deal matches those filters. Try clearing the search or widening the discount.</p>';
  }
  return list.map(card).join('\n');
}

export function statsLine(total, shown) {
  return shown === total
    ? `<p class="count">Showing all ${total} deals</p>`
    : `<p class="count">Showing ${shown} of ${total} deals</p>`;
}

export function detail(d) {
  const v = VERDICTS[d.verdict];
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="deal-top">
    <span class="off">${percentOff(d)}% off</span>
    ${verdictBadge(d)}
  </div>
  <h1>${escape(d.title)}</h1>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}${d.per ? ` per ${escape(d.per)}` : ''}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}${d.per ? ` per ${escape(d.per)}` : ''}</dd>
    <dt>You save</dt><dd>${usd(saved(d))} (${percentOff(d)}% off)</dd>
    <dt>Is it really a deal?</dt><dd><strong>${escape(v.label)}.</strong> ${escape(d.note)} ${escape(v.hint)}</dd>
    ${d.also ? `<dt>Same product elsewhere</dt><dd>${alsoText(d)}</dd>` : ''}
    <dt>Price checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View it at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
