// Screen and events. Search logic lives in search.js (pure, no DOM).
const $ = id => document.getElementById(id), root = document.documentElement;

// Icons (Lucide paths, ISC) as inline SVG.
const P = {
  find: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>',
  moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
  old: '<path d="M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4M12 8v4l3 2"/>',
  copy: '<path d="M9 9h11v11H9zM15 5H4v11"/>',
  ok: '<path d="m5 12 5 5 9-10"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const STATUS = [
  ['Active', '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'],
  ['Amalgamated', '<path d="M6 4v3c0 5 6 4 6 9v4M18 4v3c0 5-6 4-6 9"/>'],
  ['Strike Off', '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>'],
  ['Under Liquidation', '<path d="M12 4 3 20h18zM12 10v4M12 17v.1"/>'],
];
STATUS.forEach(([s, d]) => P[s] = d);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tip = (t, c = '') => `data-tip="${t}" tabindex="-1" class="${c}"`;
const key = n => words(n).join(' ');
const same = {};
ROWS.forEach(r => same[key(r.name)] = (same[key(r.name)] || 0) + 1);
const VALID_STATES = new Set(ROWS.map(r => r.state));
const VALID_STATUS = new Set(STATUS.map(([s]) => s));

let status = '', page = 1, restoring = false;

function readUrl() {
  const u = new URLSearchParams(location.search);
  $('q').value = u.get('q') || '';
  const st = u.get('state') || '';
  $('state').value = VALID_STATES.has(st) ? st : '';
  const s = u.get('status') || '';
  status = VALID_STATUS.has(s) ? s : '';
  const p = parseInt(u.get('page') || '1', 10);
  page = Number.isInteger(p) && p > 0 ? p : 1;
}

function writeUrl(mode) {
  if (restoring) return;
  const u = new URLSearchParams();
  const q = $('q').value, state = $('state').value;
  if (q) u.set('q', q);
  if (state) u.set('state', state);
  if (status) u.set('status', status);
  if (page > 1) u.set('page', page);
  const url = u.size ? '?' + u : location.pathname;
  try {
    if (mode === 'push' && url !== location.pathname + location.search) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  } catch { }
}

function mark(name) {
  const q = words($('q').value);
  return name.split(' ').map(w => {
    const n = words(w)[0];
    return n && q.some(t => n.startsWith(t) || (t.length > 3 && dist(t, n) <= (t.length > 6 ? 2 : 1))) ? `<mark>${esc(w)}</mark>` : esc(w);
  }).join(' ');
}

function row({ r, via }) {
  const n = STATUS.findIndex(([s]) => s === r.status), twins = same[key(r.name)];
  return `<li><span class="st s${n}" role="img" data-tip="${r.status}" tabindex="0" aria-label="${r.status}">${icon(r.status)}</span><div><h2>${mark(r.name)}${twins > 1 ? `<span class="twin" data-tip="${twins} companies share this name. Compare state, year and number." tabindex="0">×${twins}</span>` : ''}</h2>
  <div class="meta"><span ${tip('State')}>${r.state}</span><span ${tip('Incorporated ' + r.incorporated)}>${r.incorporated.slice(0, 4)}</span><span ${tip('Paid-up capital ₹' + (+r.paid_up_capital_inr).toLocaleString('en-IN'))}>₹${new Intl.NumberFormat('en-IN', { notation: 'compact' }).format(r.paid_up_capital_inr)}</span>${r.old_name ? ` <span ${tip('Former name', 'old' + (via === 'old' ? ' hit' : ''))}>${icon('old')}${esc(r.old_name)}</span>` : ''}</div></div><span ${tip('Company number', 'num')}>${r.company_number}</span><button class="ghost copy" data-c="${r.company_number}" data-tip="Copy number" aria-label="Copy company number">${icon('copy')}</button></li>`;
}

function draw(mode = 'replace') {
  hide();
  const state = $('state').value, q = $('q').value;
  const all = search(ROWS, q), inState = all.filter(({ r }) => !state || r.state === state);
  const found = inState.filter(({ r }) => !status || r.status === status);
  $('clear').hidden = !q;
  const pages = Math.ceil(found.length / 10); page = Math.min(page, pages || 1);
  $('count').textContent = found.length ? `${page * 10 - 9}–${Math.min(page * 10, found.length)} of ${found.length}` : '0';
  drawPages(pages);
  document.querySelectorAll('[data-s]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.s === status); b.dataset.tip = `${b.dataset.s} · ${inState.filter(x => x.r.status === b.dataset.s).length}`; });
  if (found.length) { $('list').innerHTML = found.slice(page * 10 - 10, page * 10).map(row).join(''); }
  else {
    const k = words(q).join('');
    const legalOnly = q.trim() && !k && !/^[A-Z]?\d{3,}[A-Z0-9]*$/.test(q.trim().replace(/[\s-]/g, '').toUpperCase()) && !/^[A-Z]{3}\d{4}$/.test(q.trim().replace(/[\s-]/g, '').toUpperCase());
    const near = !all.length && k ? [...new Set(ROWS.map(r => r.name))].map(n => [dist(k, words(n).join(' ')), n]).sort((a, b) => a[0] - b[0]).slice(0, 3) : [];
    const msg = all.length ? `${all.length} hidden by filters` : legalOnly ? 'That is only a legal suffix — try a distinctive word or the number' : 'Try one distinctive word or the number';
    $('list').innerHTML = `<li class="empty">${icon('find')}<h2>No match</h2><p>${msg}</p><div>${near.map(([, n]) => `<button data-q="${esc(n)}" data-tip="Closest name">${esc(n)}</button>`).join('')}${state || status ? '<button data-reset>Clear filters</button>' : ''}</div></li>`;
  }
  writeUrl(mode);
}

function drawPages(n) {
  const nums = [...new Set([1, page - 1, page, page + 1, n])].filter(p => p >= 1 && p <= n).sort((a, b) => a - b);
  const btn = (p, label, extra = '') => `<button data-p="${p}" ${extra}>${label}</button>`;
  $('pages').hidden = n < 2;
  $('pages').innerHTML = btn(page - 1, '‹', `aria-label="Previous page" data-tip="Previous" ${page === 1 ? 'disabled' : ''}`) + nums.map((p, i) => (i && p - nums[i - 1] > 1 ? '<span>…</span>' : '') + btn(p, p, p === page ? 'aria-current="page"' : '')).join('') + btn(page + 1, '›', `aria-label="Next page" data-tip="Next" ${page === n ? 'disabled' : ''}`);
}

let timer;
function show(el) {
  const t = $('tip'); clearTimeout(timer); t.textContent = el.dataset.tip; t.hidden = false;
  const r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, root.clientWidth - w - 8)) + 'px';
  t.style.top = (r.top > h + 16 ? r.top - h - 8 : r.bottom + 8) + 'px';
}
function hide() { $('tip').hidden = true; }
const over = e => { const el = e.target.closest?.('[data-tip]'); el ? show(el) : hide(); };
addEventListener('pointerover', over);
addEventListener('focusin', over);
addEventListener('scroll', hide, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType === 'touch') { over(e); timer = setTimeout(hide, 2000); } });

function paint() {
  const night = root.dataset.theme === 'night', label = night ? 'Day theme' : 'Night theme';
  $('theme').innerHTML = icon(night ? 'sun' : 'moon');
  $('theme').dataset.tip = label;
  $('theme').setAttribute('aria-label', label);
}
$('theme').onclick = () => {
  const apply = () => { root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night'; try { localStorage.theme = root.dataset.theme } catch { } paint(); hide(); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return apply();
  const b = $('theme').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 600, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }));
};

[...new Set(ROWS.map(r => r.state))].sort().forEach(s => $('state').add(new Option(s)));
$('status').innerHTML = STATUS.map(([s], n) => `<button class="s${n}" data-s="${s}" aria-label="${s}">${icon(s)}</button>`).join('');
$('glass').innerHTML = icon('find');
$('clear').innerHTML = icon('x');

const reset = push => { page = 1; draw(push ? 'push' : 'replace'); };
$('q').oninput = () => reset(false);
$('state').onchange = () => reset(true);

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.c) { navigator.clipboard?.writeText(d.c).then(() => { b.innerHTML = icon('ok') }); return; }
  if (d.p) {
    const kb = e.detail === 0;
    page = +d.p; draw('push');
    if (kb) $('pages').querySelector('[aria-current]')?.focus();
    else $('q').closest('.box').scrollIntoView({ block: 'start' });
    return;
  }
  if (d.s) status = status === d.s ? '' : d.s;
  else if (d.q) { $('q').value = d.q; }
  else if ('reset' in d) { status = ''; $('state').value = ''; }
  else if (b.id === 'clear') { $('q').value = ''; $('q').focus(); }
  else return;
  reset(true);
});

addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== $('q') && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); $('q').focus(); }
  if (e.key === 'Escape') { $('q').value = ''; hide(); reset(false); }
});

addEventListener('popstate', () => {
  restoring = true;
  readUrl();
  page = Math.max(1, page);
  draw('replace');
  restoring = false;
});

readUrl();
paint();
draw('replace');
