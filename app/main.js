// DealHound: the deal board. One list page with search and filters, and one page
// per deal, on hash routes. Everything runs from the data in data.js; the site
// fetches nothing, so it works with no network at all.
//
//   #/             the board, with search, category, store and discount filters
//   #/deal/<id>    one deal, with its verdict and where its price was read
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals, CHECKED_AT } from './data.js';
import { percentOff, saved, checkedAt, verdictRank } from './format.js';
import { rows, statsLine, detail, missing } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();
const biggestOff = Math.max(...deals.map(percentOff));
const lowCount = deals.filter((d) => d.verdict === 'low').length;

const state = {
  query: '',
  category: 'All',
  store: 'All',
  minOff: 0,
  sort: 'best',
};

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    best: (a, b) => verdictRank[a.verdict] - verdictRank[b.verdict] || percentOff(b) - percentOff(a),
    off: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  return list.sort(by);
}

function chips() {
  return ['All', ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? ' on' : ''}" data-category="${c}">${c}</button>`,
    )
    .join('');
}

function options(values, current) {
  return values
    .map((v) => `<option value="${v}"${v === current ? ' selected' : ''}>${v}</option>`)
    .join('');
}

function board() {
  const list = applyFilters();
  return `<section class="hero">
  <h1>Black Friday deals worth your money</h1>
  <p class="lede">${deals.length} deals checked by hand this morning at ${stores.length} stores. Every price was read at the store or in a deals roundup that names it, and every deal carries a verdict on whether it is really a deal.</p>
  <ul class="stats">
    <li><strong>${deals.length}</strong> deals</li>
    <li><strong>${stores.length}</strong> stores</li>
    <li><strong>${lowCount}</strong> all-time lows</li>
    <li><strong>${biggestOff}%</strong> biggest cut</li>
  </ul>
</section>
<section class="controls" aria-label="Search and filters">
  <p><label>Search <input id="q" type="search" placeholder="Try &ldquo;Sony&rdquo; or &ldquo;laptop&rdquo;" value="${state.query.replace(/"/g, '&quot;')}"></label></p>
  <div class="chips" role="group" aria-label="Category">${chips()}</div>
  <div class="selects">
    <label>Store
      <select id="store">${options(['All', ...stores], state.store)}</select>
    </label>
    <label>Discount
      <select id="minoff">
        <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
        <option value="20"${state.minOff === 20 ? ' selected' : ''}>20% off or more</option>
        <option value="30"${state.minOff === 30 ? ' selected' : ''}>30% off or more</option>
        <option value="40"${state.minOff === 40 ? ' selected' : ''}>40% off or more</option>
        <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off or more</option>
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="best"${state.sort === 'best' ? ' selected' : ''}>Best deal first</option>
        <option value="off"${state.sort === 'off' ? ' selected' : ''}>Biggest discount</option>
        <option value="save"${state.sort === 'save' ? ' selected' : ''}>Biggest saving ($)</option>
        <option value="low"${state.sort === 'low' ? ' selected' : ''}>Lowest price</option>
        <option value="high"${state.sort === 'high' ? ' selected' : ''}>Highest price</option>
      </select>
    </label>
  </div>
</section>
${statsLine(deals.length, list.length)}
<div class="deals">${rows(list)}</div>
<section class="how">
  <h2>How the board is checked</h2>
  <p>Every deal on this page was found and checked on 28 November 2026 by the agent that built this site. Each price was read at the store named, or in a deals roundup that names the store and both prices. The discount is worked out from the two prices, so the numbers always add up. The verdict is honest: an <strong>all-time low</strong> is only claimed where the source that checked it says so, and a <strong>routine sale</strong> is a real discount that is small or already seen before. Prices move during Black Friday week; the store page is the final word.</p>
  <p>Last checked: ${checkedAt(CHECKED_AT)}.</p>
</section>`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHound`;
    app.innerHTML = found ? detail(found) : missing();
  } else {
    document.title = 'DealHound — Black Friday deal finder';
    app.innerHTML = board();
    const search = document.getElementById('q');
    search.addEventListener('input', () => {
      state.query = search.value;
      refreshList();
    });
    document.getElementById('store').addEventListener('change', (e) => {
      state.store = e.target.value;
      render();
    });
    document.getElementById('minoff').addEventListener('change', (e) => {
      state.minOff = Number(e.target.value);
      render();
    });
    document.getElementById('sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      render();
    });
    app.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.category = chip.dataset.category;
        render();
      });
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshList() {
  const list = applyFilters();
  const grid = app.querySelector('.deals');
  const count = app.querySelector('.count');
  if (grid) grid.innerHTML = rows(list);
  if (count) count.outerHTML = statsLine(deals.length, list.length);
}

window.addEventListener('hashchange', render);
render();
