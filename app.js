import { search, words, dist } from './search.js';
import { Papa } from './vendor/papaparse.mjs';

const $ = i => document.getElementById(i);
const kind = s => s.split(' ')[0];

// Lucide icons (lucide-icons/lucide, ISC), inline SVG, 16px.
const P = {
  find: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.34-4.34"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  Active: '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
  Amalgamated: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
  Strike: '<circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/>',
  Under: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  cal: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
  rs: '<path d="m14 20-8-8h4c5.333 0 5.333-8 0-8"/><path d="M6 4h12"/><path d="M6 8h12"/>',
  id: '<path d="M13 19a4 4 0 0 0-8 0"/><path d="M16 10h2"/><path d="M16 14h2"/><circle cx="9" cy="12" r="3"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
  old: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  twin: '<path d="M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"/><path d="M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"/><rect width="8" height="8" x="14" y="14" rx="2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>',
  l: '<path d="m15 18-6-6 6-6"/>',
  r: '<path d="m9 18 6-6-6-6"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function load() {
  try {
    const res = await fetch('data/companies.csv');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = Papa.parse(await res.text(), { header: true, skipEmptyLines: true });
    init(data);
  } catch (e) {
    $('list').innerHTML = `<li class="empty">${icon('find')}<h2>Could not load companies</h2><p>The company list failed to load. Check your connection and try again.</p><div><button id="retry">Try again</button></div></li>`;
    $('retry').onclick = load;
  }
}

function init(ROWS) {
  const same = {};
  ROWS.forEach(r => { const k = words(r.name).join(' '); same[k] = (same[k] || 0) + 1; });

  $('box').innerHTML = icon('find') + `<input id="q" maxlength="120" autocomplete="off" aria-label="Name, old name or company number" placeholder="Name, old name or number"><button id="clear" aria-label="Clear" data-tip="Clear">${icon('x')}</button>`;
  [...new Set(ROWS.map(r => r.state))].sort().forEach(s => $('state').add(new Option(s)));
  ['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation'].forEach(s => $('tools').insertAdjacentHTML('beforeend', `<button class="f ${kind(s)}" data-s="${s}" data-tip="${s}" aria-label="${s}" aria-pressed="false">${icon(kind(s))}</button>`));
  $('tools').insertAdjacentHTML('beforeend', '<span id="count" data-tip="Companies found" tabindex="0"></span>');

  const url = new URLSearchParams(location.search);
  let status = url.get('status') || '', page = 0, found = [];
  $('q').value = url.get('q') || '';
  $('state').value = url.get('state') || '';

  const money = v => '₹' + new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 2 }).format(+v);
  const date = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const chip = (i, t, v, c = '') => `<span class="${c}" data-tip="${t}" tabindex="0">${icon(i)}${v}</span>`;

  function mark(name) {
    const q = words($('q').value);
    return name.split(' ').map(w => {
      const n = words(w)[0];
      if (!n) return `<small>${esc(w)}</small>`;
      return q.some(t => n.startsWith(t) || (t.length > 3 && dist(t, n) <= (t.length > 6 ? 2 : 1))) ? `<mark>${esc(w)}</mark>` : esc(w);
    }).join(' ');
  }

  function row({ r, via }) {
    const n = same[words(r.name).join(' ')];
    return `<li><span class="st ${kind(r.status)}" role="img" data-tip="${r.status}" tabindex="0" aria-label="${r.status}">${icon(kind(r.status))}</span><div><h2>${mark(r.name)}${n > 1 ? chip('twin', 'Companies with this name', n, 'twin') : ''}</h2><div class="meta">${chip('pin', 'State', r.state)}${chip('cal', 'Incorporated', date(r.incorporated))}${chip('rs', 'Paid-up capital', money(r.paid_up_capital_inr))}${chip('id', 'Company number', r.company_number, 'num')}${r.old_name ? chip('old', 'Former name', esc(r.old_name), via === 'old' ? 'wide old' : 'wide') : ''}</div></div><button class="cp" data-c="${r.company_number}" data-tip="Copy number" aria-label="Copy company number">${icon('copy')}</button></li>`;
  }

  function legalOnly(raw) {
    const t = raw.trim();
    return t && !words(t).length && !/^[A-Z]?\d{3,}[A-Z0-9]*$/i.test(t.replace(/[\s-]/g, '').toUpperCase());
  }

  function draw() {
    const st = $('state').value, raw = $('q').value;
    const all = search(ROWS, raw);
    found = all.filter(({ r }) => (!st || r.state === st) && (!status || r.status === status));
    const pages = Math.ceil(found.length / 20);
    page = Math.min(page, Math.max(0, pages - 1));
    $('count').textContent = found.length;
    $('clear').hidden = !raw;
    document.querySelectorAll('.f').forEach(b => {
      const on = b.dataset.s === status;
      const n = all.filter(({ r }) => (!st || r.state === st) && r.status === b.dataset.s).length;
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', `${b.dataset.s} ${n} companies`);
      b.innerHTML = icon(kind(b.dataset.s)) + (on ? b.dataset.s + ' ' : '') + n;
    });
    if (!found.length) {
      const msg = legalOnly(raw)
        ? 'That is only a legal suffix. Type a distinctive word from the name, a former name, or the company number.'
        : all.length
          ? `${all.length} found outside these filters. Clear them or try another word, former name, or company number.`
          : 'Try one distinctive word from the name, a former name, or the company number.';
      $('list').innerHTML = `<li class="empty" style="display:block">${icon('find')}<h2>No company matches</h2><p>${msg}</p><div>${st || status ? '<button id="reset">Clear filters</button>' : ''}<button id="again">Start over</button></div></li>`;
    } else {
      $('list').innerHTML = found.slice(page * 20, page * 20 + 20).map(row).join('');
    }
    $('try').innerHTML = raw ? '' : [['Bluepeek Infar', 'Misspelt name'], ['Everline Foods', 'Former name'], ['U63241UP2023PTC100000', 'Company number']].map(([v, t]) => `<button data-q="${v}" data-tip="${t}">${v}</button>`).join('');
    if (!found.length && !all.length) {
      const k = words($('q').value).join('');
      if (k) {
        const near = [...new Set(ROWS.map(r => r.name))].map(n => [dist(k, words(n).join('')), n]).sort((a, b) => a[0] - b[0]).slice(0, 3);
        $('list').querySelector('.empty div').insertAdjacentHTML('afterbegin', near.map(([, n]) => `<button data-q="${esc(n)}" data-tip="Closest name">${esc(n)}</button>`).join(''));
      }
    }
    $('pages').innerHTML = pages > 1 ? `<button data-p="-1" data-tip="Previous" aria-label="Previous page" ${page ? '' : 'disabled'}>${icon('l')}</button><span>${page + 1} / ${pages}</span><button data-p="1" data-tip="Next" aria-label="Next page" ${page < pages - 1 ? '' : 'disabled'}>${icon('r')}</button>` : '';
    const u = new URLSearchParams();
    [['q', $('q').value], ['state', st], ['status', status]].forEach(([k, v]) => v && u.set(k, v));
    try { history.replaceState(null, '', '?' + u) } catch { }
  }

  $('q').oninput = $('state').onchange = () => { page = 0; draw(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.q) { $('q').value = b.dataset.q; status = ''; $('state').value = ''; page = 0; }
    else if (b.dataset.s) { status = status === b.dataset.s ? '' : b.dataset.s; page = 0; }
    else if (b.dataset.p) { page += +b.dataset.p; }
    else if (b.dataset.c) { navigator.clipboard?.writeText(b.dataset.c).then(() => { b.innerHTML = icon('ok') }); return; }
    else {
      if (b.id !== 'reset') $('q').value = '';
      if (b.id !== 'clear') { status = ''; $('state').value = ''; }
      page = 0;
    }
    draw();
  });

  document.addEventListener('keydown', e => {
    const tag = e.target.tagName;
    if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(tag)) { e.preventDefault(); $('q').focus(); }
    else if (e.key === 'Escape' && e.target === $('q')) {
      if ($('q').value) { $('q').value = ''; page = 0; draw(); }
      else { status = ''; $('state').value = ''; page = 0; draw(); }
    }
  });

  draw();
}

load();
