import {
  state, load, save, replaceAll, resetAll, uid, ymd, fromYmd, addDays, daysInMonth, todayStr, daysUntil, monthKey,
} from './store.js';
import { t, locale, dayName, fmtDate, fmtMonth } from './i18n.js';

load();

/* ====================================================================
   Helpers
==================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => `${esc(state.settings.currency || 'RM')} ${(+n || 0).toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
const MON_FIRST = [1, 2, 3, 4, 5, 6, 0]; // weekday order, Monday first
const GROCERY_CATS = ['produce', 'meat', 'dairy', 'dry', 'frozen', 'drinks', 'household', 'other'];
const EXPENSE_CATS = ['groceries', 'bills', 'kids', 'health', 'transport', 'dining', 'home', 'personal', 'other'];
const ACCENTS = ['rose', 'coral', 'sand', 'sage', 'teal', 'ocean', 'lavender', 'plum'];
const SLOTS = ['breakfast', 'lunch', 'dinner'];

const ICONS = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  kitchen: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v6M9 3v6M17 3c-2 2-3 5-3 8h3v10"/>',
  chores: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  money: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
};
const svg = k => `<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

const ui = {
  tab: 'home', page: null,
  sub: { kitchen: 'meals', money: 'overview', family: 'calendar', health: 'meds' },
  weekOffset: 0,
  month: monthKey(new Date()),
  calMonth: monthKey(new Date()), calSel: todayStr(),
  choreWeek: 0, choreDate: null,
};

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

const empty = msg => `<p class="empty">${esc(msg)}</p>`;
const catLabel = c => t('cat.' + c);
const optList = (arr, prefix) => arr.map(v => ({ v, l: t(prefix + v) }));
const chk = (on, attrs) => `<button class="chk ${on ? 'on' : ''}" ${attrs} aria-pressed="${!!on}">✓</button>`;
const subtabs = (key, items) => `<div class="seg" role="tablist">${items.map(([v, l]) =>
  `<button role="tab" class="${ui.sub[key] === v ? 'on' : ''}" data-a="sub" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
const isDark = () => document.documentElement.dataset.theme === 'dark';
const tools = () => `<div class="tools"><button class="langpill" data-a="toplang" aria-label="Language / Bahasa"><span class="${state.settings.lang === 'en' ? 'on' : ''}">EN</span><span class="${state.settings.lang === 'ms' ? 'on' : ''}">BM</span></button>
  <button class="iconbtn" data-a="toptheme" aria-label="Theme">${isDark() ? '☀️' : '🌙'}</button></div>`;
const header = (title, sub, extra = '') => `<header class="top">
  ${ui.page ? `<button class="iconbtn" data-a="back" aria-label="${esc(t('back'))}">‹</button>` : ''}
  <div class="ttl"><h1>${esc(title)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div><span class="spacer"></span>${extra}${tools()}</header>`;
const fab = a => `<button class="fab" data-a="${a}" aria-label="${esc(t('add'))}">+</button>`;
const cardHead = (title, page, tab, ico) => `<div class="card-h">${ico ? `<span class="cico">${ico}</span>` : ''}<h2>${esc(title)}</h2>${
  page || tab ? `<button class="more" data-a="${page ? 'go' : 'nav'}" data-${page ? 'page' : 'tab'}="${page || tab}">${esc(t('seeAll'))}</button>` : ''}</div>`;

/* ====================================================================
   Domain logic
==================================================================== */
const choresFor = ds => state.chores.filter(c => c.date === ds);

function billDueDate(bill, y, m) { return new Date(y, m, Math.min(+bill.day || 1, daysInMonth(y, m))); }
function upcomingBills(withinDays) {
  const now = new Date(); const today = fromYmd(todayStr()); const limit = addDays(today, withinDays);
  const out = [];
  for (let off = 0; off < 2; off++) {
    const ref = new Date(now.getFullYear(), now.getMonth() + off, 1);
    const key = monthKey(ref);
    state.bills.forEach(b => {
      if (b.paid && b.paid[key]) return;
      const due = billDueDate(b, ref.getFullYear(), ref.getMonth());
      if (due <= limit) out.push({ bill: b, due, key, overdue: due < today });
    });
  }
  return out.sort((a, b) => a.due - b.due);
}

function eventsOn(ds) {
  const out = [];
  const md = ds.slice(5);
  state.events.forEach(e => {
    if (e.date === ds || (e.yearly && e.date.slice(5) === md)) out.push({ title: e.title, time: e.time, type: e.type, id: e.id, src: 'event' });
  });
  state.kids.forEach(k => {
    if (k.birth && k.birth.slice(5) === md) out.push({ title: t('birthdayOf', { name: k.name }), type: 'birthday', src: 'kid' });
  });
  const dow = fromYmd(ds).getDay();
  state.schedule.forEach(s => {
    if (+s.day === dow) {
      const kid = state.kids.find(k => k.id === s.kid);
      out.push({ title: `${kid ? kid.name + ': ' : ''}${s.title}`, time: s.time, type: 'school', src: 'schedule' });
    }
  });
  state.vaccines.forEach(v => {
    if (!v.done && v.date === ds) {
      const kid = state.kids.find(k => k.id === v.kid);
      out.push({ title: `${t('vaccine')}: ${kid ? kid.name + ' – ' : ''}${v.name}`, type: 'health', src: 'vaccine' });
    }
  });
  return out.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}
const upcomingEvents = (n, includeToday = true) => {
  const out = []; const today = new Date();
  for (let i = includeToday ? 0 : 1; i < n; i++) {
    const ds = ymd(addDays(today, i));
    eventsOn(ds).filter(e => e.src !== 'schedule' || i === 0).forEach(e => out.push({ date: ds, ...e }));
  }
  return out;
};

function medsFor(ds) {
  const taken = state.medTaken[ds] || {};
  const out = [];
  state.meds.forEach(m => String(m.times || '').split(',').map(s => s.trim()).filter(Boolean).forEach(tm => {
    out.push({ med: m, time: tm, key: `${m.id}|${tm}`, taken: !!taken[`${m.id}|${tm}`] });
  }));
  return out.sort((a, b) => a.time.localeCompare(b.time));
}

function monthTotals(mk) {
  let spent = 0, income = 0; const cats = {};
  state.expenses.forEach(e => {
    if (!e.date.startsWith(mk)) return;
    if (e.type === 'income') income += +e.amount;
    else { spent += +e.amount; cats[e.cat] = (cats[e.cat] || 0) + +e.amount; }
  });
  return { spent, income, cats };
}

/* ====================================================================
   Views: tabs
==================================================================== */
const emptyCta = (msg, label, attrs) => `<div class="empty-cta"><p>${esc(msg)}</p><button class="btn sm primary" ${attrs}>+ ${esc(label)}</button></div>`;

function ring(done, total) {
  const R = 30, C = 2 * Math.PI * R; const frac = total ? done / total : 0;
  return `<div class="ring"><svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${R}" class="rg-bg"/>
    <circle cx="38" cy="38" r="${R}" class="rg-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 38 38)"/></svg>
    <div class="rg-t">${total ? `<b>${done}/${total}</b><small>${esc(t('hero.done'))}</small>` : '<b>✓</b>'}</div></div>`;
}

function viewHome() {
  const today = todayStr();
  const hr = new Date().getHours();
  const greet = hr < 12 ? t('greet.morning') : hr < 18 ? t('greet.afternoon') : t('greet.evening');
  const name = state.settings.name || '';
  const meals = state.meals[today] || {};
  const hasMeal = SLOTS.some(s => meals[s]);
  const chores = choresFor(today);
  const choresDone = chores.filter(c => c.done).length;
  const bills = upcomingBills(7);
  const events = upcomingEvents(7);
  const todayEvents = eventsOn(today).filter(e => e.src !== 'schedule');
  const meds = medsFor(today);
  const expiring = state.pantry.filter(p => p.expiry && daysUntil(p.expiry) <= 3).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const mt = monthTotals(monthKey(new Date()));
  const pct = state.budget > 0 ? Math.min(100, (mt.spent / state.budget) * 100) : 0;
  const todos = state.todos.filter(x => !x.done);
  const groceryLeft = state.grocery.filter(g => !g.done).length;
  const quote = t('quote.' + (Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 864e5) % 7));
  const installable = installPrompt || (isMobile() && !isStandalone() && !inFrame());
  const showInstall = installable && !localStorage.getItem('wifebook:noinstall') && !isStandalone();

  const steps = [
    [state.budget > 0, t('start.budget'), 'data-a="set-budget"'],
    [state.chores.length > 0, t('start.chore'), 'data-a="add-chore"'],
    [Object.keys(state.meals).length > 0, t('start.meal'), `data-a="open-day" data-date="${today}"`],
    [state.bills.length > 0, t('start.bill'), 'data-a="add-bill"'],
  ];
  const stepsDone = steps.filter(x => x[0]).length;
  const QA = [['expense', '💸', t('qa.expense')], ['grocery', '🛒', t('qa.grocery')], ['chore', '🧹', t('qa.chore')], ['meal', '🍲', t('qa.meal')],
    ['note', '📝', t('qa.note')], ['event', '📅', t('qa.event')], ['todo', '✅', t('qa.todo')], ['med', '💊', t('qa.med')]];

  return `<header class="topbar"><div class="brand"><img src="icons/icon-192.png" width="30" height="30" alt=""><span>${esc(t('app.name'))}</span></div>${tools()}</header>

  <section class="hero">
    <div class="hero-row">
      <div class="hero-main">
        <div class="hero-date">${esc(fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
        <h2 class="hero-greet">${esc(greet)}${name ? `,<br>${esc(name)}` : ''} 👋</h2>
      </div>
      ${ring(choresDone, chores.length)}
    </div>
    <p class="hero-quote">“${esc(quote)}”</p>
    <div class="hero-chips">
      <span>🧹 ${esc(t('hero.chores', { n: chores.length - choresDone }))}</span>
      <span>💳 ${esc(t('hero.bills', { n: bills.length }))}</span>
      <span>📅 ${esc(t('hero.events', { n: todayEvents.length }))}</span>
    </div>
  </section>

  <div class="qa">${QA.map(([k, ico, l]) => `<button data-a="qa" data-q="${k}"><span class="qi">${ico}</span><span>${esc(l)}</span></button>`).join('')}</div>

  ${showInstall ? `<div class="card accent banner"><span class="cico">📲</span><div class="grow"><b>${esc(t('install.title'))}</b><div class="small muted">${esc(installPrompt ? t('install.desc') : isIOS() ? t('install.ios') : t('install.manual'))}</div></div>
    ${installPrompt ? `<button class="btn primary sm" data-a="install">${esc(t('install.btn'))}</button>` : ''}<button class="iconbtn" data-a="hide-install" aria-label="${esc(t('close'))}">×</button></div>` : ''}

  ${stepsDone < steps.length ? `<div class="card start"><div class="card-h"><span class="cico">🚀</span><h2>${esc(t('start.title'))}</h2><span class="badge">${stepsDone}/${steps.length}</span></div>
    <div class="bar" style="margin-bottom:6px"><i style="width:${(stepsDone / steps.length) * 100}%"></i></div>
    ${steps.map(([ok, l, a]) => `<button class="step ${ok ? 'ok' : ''}" ${ok ? 'disabled' : a}><span class="sk">${ok ? '✓' : ''}</span><span class="grow">${esc(l)}</span>${ok ? '' : '<span class="muted">›</span>'}</button>`).join('')}</div>` : ''}

  <div class="card">${cardHead(t('home.meals'), null, 'kitchen', '🍲')}
    ${hasMeal ? `<div data-a="open-day" data-date="${today}" class="tap">${SLOTS.map(s => `<div class="slot"><span class="k">${esc(t('meal.' + s))}</span><span class="v">${esc(meals[s] || '')}</span></div>`).join('')}</div>`
      : emptyCta(t('home.noMeal'), t('cta.meal'), `data-a="open-day" data-date="${today}"`)}</div>

  <div class="card">${cardHead(t('home.chores'), null, 'chores', '🧹')}
    ${chores.length ? chores.map(c => `<div class="row ${c.done ? 'done' : ''}">${chk(c.done, `data-a="chore" data-id="${c.id}"`)}<span class="grow title">${esc(c.title)}</span></div>`).join('')
      : state.chores.length ? empty(t('home.noChores')) : emptyCta(t('home.noChoresYet'), t('cta.chore'), 'data-a="add-chore"')}</div>

  ${meds.length ? `<div class="card">${cardHead(t('home.meds'), 'health', null, '💊')}${meds.map(m => `<div class="row ${m.taken ? 'done' : ''}">${chk(m.taken, `data-a="med" data-key="${esc(m.key)}"`)}<span class="grow title">${esc(m.med.name)} ${m.med.dose ? `<span class="muted small">${esc(m.med.dose)}</span>` : ''}<div class="small muted">${esc(m.med.person || '')}</div></span><span class="badge">${esc(m.time)}</span></div>`).join('')}</div>` : ''}

  <div class="card">${cardHead(t('home.bills'), null, 'money', '💳')}
    ${bills.length ? bills.map(b => `<div class="row"><span class="grow title">${esc(b.bill.name)}<div class="small muted">${esc(fmtDate(b.due, { day: 'numeric', month: 'short' }))}</div></span><span>${money(b.bill.amount)}</span>${b.overdue ? `<span class="badge bad">${esc(t('overdue'))}</span>` : ''}</div>`).join('')
      : state.bills.length ? empty(t('home.noBills')) : emptyCta(t('home.noBillsYet'), t('cta.bill'), 'data-a="add-bill"')}</div>

  <div class="card">${cardHead(t('home.events'), 'family', null, '📅')}
    ${events.length ? events.slice(0, 6).map(e => `<div class="row"><span class="grow title">${esc(e.title)}${e.time ? ` <span class="muted small">${esc(e.time)}</span>` : ''}</span><span class="badge">${e.date === today ? esc(t('today')) : esc(fmtDate(fromYmd(e.date), { weekday: 'short', day: 'numeric', month: 'short' }))}</span></div>`).join('')
      : emptyCta(t('home.noEvents'), t('cta.event'), 'data-a="qa" data-q="event"')}</div>

  <div class="card">${cardHead(t('home.budget'), null, 'money', '🎯')}
    ${state.budget > 0 ? `<div class="bar ${mt.spent > state.budget ? 'over' : ''}"><i style="width:${pct}%"></i></div>
      <div class="small muted" style="margin-top:6px">${t('spentOf', { a: money(mt.spent), b: money(state.budget) })}</div>`
      : emptyCta(t('home.noBudget'), t('budget.set'), 'data-a="set-budget"')}</div>

  ${expiring.length ? `<div class="card">${cardHead(t('home.expiring'), null, 'kitchen', '⏰')}${expiring.slice(0, 5).map(p => `<div class="row"><span class="grow title">${esc(p.name)}</span>${expiryBadge(p.expiry)}</div>`).join('')}</div>` : ''}

  <div class="grid2">
    <button class="stat tint-a" data-a="goto-grocery" style="text-align:left"><div class="n">🛒 ${groceryLeft}</div><div class="l">${esc(t('home.groceryLeft'))}</div></button>
    <button class="stat tint-b" data-a="go" data-page="todo" style="text-align:left"><div class="n">✅ ${todos.length}</div><div class="l">${esc(t('home.todosOpen'))}</div></button>
  </div>`;
}

function expiryBadge(ds) {
  const d = daysUntil(ds);
  if (d < 0) return `<span class="badge bad">${esc(t('expired'))}</span>`;
  if (d === 0) return `<span class="badge bad">${esc(t('today'))}</span>`;
  if (d <= 3) return `<span class="badge warn">${esc(t('inDays', { n: d }))}</span>`;
  return `<span class="badge">${esc(fmtDate(fromYmd(ds), { day: 'numeric', month: 'short' }))}</span>`;
}

/* ---------- Kitchen ---------- */
function viewKitchen() {
  const sub = ui.sub.kitchen;
  let body = '';
  if (sub === 'meals') body = mealsView();
  else if (sub === 'recipes') body = recipesView();
  else if (sub === 'grocery') body = groceryView();
  else body = pantryView();
  return `${header(t('tab.kitchen'))}${subtabs('kitchen', [['meals', t('k.meals')], ['recipes', t('k.recipes')], ['grocery', t('k.grocery')], ['pantry', t('k.pantry')]])}${body}`;
}

function weekStart(offset) {
  const now = new Date(); const dow = (now.getDay() + 6) % 7; // Monday = 0
  return addDays(now, -dow + offset * 7);
}
function mealsView() {
  const start = weekStart(ui.weekOffset); const today = todayStr();
  const end = addDays(start, 6);
  let days = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i); const ds = ymd(d); const m = state.meals[ds] || {};
    days += `<div class="day ${ds === today ? 'today' : ''}" data-a="open-day" data-date="${ds}"><div class="dname">${esc(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' }))}</div>
      ${SLOTS.map(s => `<div class="slot"><span class="k">${esc(t('meal.' + s))}</span><span class="v">${esc(m[s] || '')}</span></div>`).join('')}</div>`;
  }
  return `<div class="week-nav"><button class="iconbtn" data-a="week" data-d="-1" aria-label="prev">‹</button>
    <span>${esc(fmtDate(start, { day: 'numeric', month: 'short' }))} – ${esc(fmtDate(end, { day: 'numeric', month: 'short' }))}</span>
    <button class="iconbtn" data-a="week" data-d="1" aria-label="next">›</button></div>
    <div class="card">${days}</div>
    ${ui.weekOffset !== 0 ? `<button class="btn block ghost" data-a="week" data-d="0">${esc(t('thisWeek'))}</button>` : ''}`;
}

function recipesView() {
  const list = [...state.recipes].sort((a, b) => a.name.localeCompare(b.name));
  return `<div class="card">${list.length ? list.map(r => `<div class="row"><div class="grow tap" data-a="edit-recipe" data-id="${r.id}"><div class="title">${esc(r.name)}</div>
    <div class="small muted">${esc(String(r.ingredients || '').split('\n').filter(Boolean).length)} ${esc(t('ingredients'))}</div></div>
    <button class="btn sm" data-a="recipe-to-grocery" data-id="${r.id}">${esc(t('toGrocery'))}</button></div>`).join('') : empty(t('recipes.empty'))}</div>${fab('add-recipe')}`;
}

function groceryView() {
  const items = state.grocery;
  const groups = GROCERY_CATS.map(c => [c, items.filter(i => i.cat === c)]).filter(([, l]) => l.length);
  const doneCount = items.filter(i => i.done).length;
  return `<form class="inline-add" data-form="grocery"><input name="name" placeholder="${esc(t('grocery.ph'))}" required autocomplete="off">
    <select name="cat" aria-label="${esc(t('f.category'))}">${GROCERY_CATS.map(c => `<option value="${c}">${esc(catLabel(c))}</option>`).join('')}</select>
    <button class="btn primary" aria-label="${esc(t('add'))}">+</button></form>
    ${groups.length ? groups.map(([c, l]) => `<div class="card"><div class="card-h"><h2>${esc(catLabel(c))}</h2><span class="muted small">${l.filter(i => !i.done).length}</span></div>
      ${l.map(i => `<div class="row ${i.done ? 'done' : ''}">${chk(i.done, `data-a="grocery-toggle" data-id="${i.id}"`)}<span class="grow title tap" data-a="edit-grocery" data-id="${i.id}">${esc(i.name)}</span></div>`).join('')}</div>`).join('') : `<div class="card">${empty(t('grocery.empty'))}</div>`}
    ${doneCount ? `<button class="btn block" data-a="grocery-clear">${esc(t('grocery.clear', { n: doneCount }))}</button>` : ''}`;
}

function pantryView() {
  const list = [...state.pantry].sort((a, b) => (a.expiry || '9999').localeCompare(b.expiry || '9999'));
  return `<div class="card">${list.length ? list.map(p => `<div class="row tap" data-a="edit-pantry" data-id="${p.id}"><div class="grow"><div class="title">${esc(p.name)}</div>
    <div class="small muted">${esc(p.qty || '')}</div></div>${p.expiry ? expiryBadge(p.expiry) : ''}</div>`).join('') : empty(t('pantry.empty'))}</div>${fab('add-pantry')}`;
}

/* ---------- Chores ---------- */
function viewChores() {
  const start = weekStart(ui.choreWeek); const today = todayStr(); const end = addDays(start, 6);
  let days = ''; let total = 0, done = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i); const ds = ymd(d); const list = choresFor(ds);
    total += list.length; done += list.filter(c => c.done).length;
    days += `<div class="card day-card ${ds === today ? 'today' : ''}"><div class="card-h"><h2 class="dname">${esc(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' }))}</h2>
      ${list.length ? `<span class="muted small">${list.filter(c => c.done).length}/${list.length}</span>` : ''}
      <button class="iconbtn add-day" data-a="add-chore-day" data-date="${ds}" aria-label="${esc(t('add'))}">+</button></div>
      ${list.length ? list.map(c => `<div class="row ${c.done ? 'done' : ''}">${chk(c.done, `data-a="chore" data-id="${c.id}"`)}<span class="grow title tap" data-a="edit-chore" data-id="${c.id}">${esc(c.title)}</span><button class="rowdel" data-a="chore-del" data-id="${c.id}" aria-label="${esc(t('delete'))}">🗑</button></div>`).join('') : `<p class="muted small" style="padding:2px 0 4px">${esc(t('chores.nothing'))}</p>`}</div>`;
  }
  return `${header(t('tab.chores'), total ? t('chores.progress', { a: done, b: total }) : '')}
    <div class="week-nav"><button class="iconbtn" data-a="chore-week" data-d="-1" aria-label="prev">‹</button>
      <span>${esc(fmtDate(start, { day: 'numeric', month: 'short' }))} – ${esc(fmtDate(end, { day: 'numeric', month: 'short' }))}</span>
      <button class="iconbtn" data-a="chore-week" data-d="1" aria-label="next">›</button></div>
    ${total ? `<div class="bar" style="margin-bottom:12px"><i style="width:${(done / total) * 100}%"></i></div>` : ''}
    ${days}
    <div class="grid2" style="margin-bottom:8px"><button class="btn" data-a="chore-copy" ${total ? '' : 'disabled'}>${esc(t('chores.copyNext'))}</button>
      <button class="btn danger" data-a="chore-clear" ${total ? '' : 'disabled'}>${esc(t('chores.clearWeek'))}</button></div>
    ${ui.choreWeek !== 0 ? `<button class="btn block ghost" data-a="chore-week" data-d="0">${esc(t('thisWeek'))}</button>` : ''}`;
}
/* ---------- Money ---------- */
function viewMoney() {
  const sub = ui.sub.money;
  const [y, m] = ui.month.split('-').map(Number);
  const nav = `<div class="week-nav"><button class="iconbtn" data-a="month" data-d="-1" aria-label="prev">‹</button><span>${esc(fmtMonth(new Date(y, m - 1, 1)))}</span><button class="iconbtn" data-a="month" data-d="1" aria-label="next">›</button></div>`;
  let body = '';
  if (sub === 'overview') {
    const mt = monthTotals(ui.month);
    const pct = state.budget > 0 ? Math.min(100, (mt.spent / state.budget) * 100) : 0;
    const left = state.budget - mt.spent;
    const cats = Object.entries(mt.cats).sort((a, b) => b[1] - a[1]);
    const max = cats.length ? cats[0][1] : 1;
    body = `<div class="card"><div class="card-h"><h2>${esc(t('budget'))}</h2><button class="more" data-a="set-budget">${esc(t('edit'))}</button></div>
      ${state.budget > 0 ? `<div class="bar ${left < 0 ? 'over' : ''}"><i style="width:${pct}%"></i></div>
        <div class="grid2" style="margin-top:12px"><div><div class="l small muted">${esc(t('spent'))}</div><b>${money(mt.spent)}</b></div>
        <div><div class="l small muted">${esc(left < 0 ? t('overBy') : t('remaining'))}</div><b style="color:${left < 0 ? 'var(--danger)' : 'var(--ok)'}">${money(Math.abs(left))}</b></div></div>`
        : `<p class="muted small">${esc(t('home.noBudget'))}</p><button class="btn block" style="margin-top:10px" data-a="set-budget">${esc(t('budget.set'))}</button>`}</div>
      <div class="grid2" style="margin-bottom:12px"><div class="stat"><div class="l">${esc(t('income'))}</div><div class="n">${money(mt.income)}</div></div>
        <div class="stat"><div class="l">${esc(t('balance'))}</div><div class="n">${money(mt.income - mt.spent)}</div></div></div>
      <div class="card"><div class="card-h"><h2>${esc(t('byCategory'))}</h2></div>
      ${cats.length ? cats.map(([c, v]) => `<div class="cat-row"><span>${esc(catLabel(c))}</span><div class="bar"><i style="width:${(v / max) * 100}%"></i></div><span>${money(v)}</span></div>`).join('') : empty(t('exp.empty'))}</div>`;
  } else if (sub === 'expenses') {
    const list = state.expenses.filter(e => e.date.startsWith(ui.month)).sort((a, b) => b.date.localeCompare(a.date));
    body = `<div class="card">${list.length ? list.map(e => `<div class="row tap" data-a="edit-expense" data-id="${e.id}"><div class="grow"><div class="title">${esc(e.note || catLabel(e.cat))}</div>
      <div class="small muted">${esc(fmtDate(fromYmd(e.date), { day: 'numeric', month: 'short' }))} · ${esc(e.type === 'income' ? t('income') : catLabel(e.cat))}</div></div>
      <b style="color:${e.type === 'income' ? 'var(--ok)' : 'inherit'}">${e.type === 'income' ? '+' : '−'}${money(e.amount)}</b></div>`).join('') : empty(t('exp.empty'))}</div>${fab('add-expense')}`;
  } else {
    const nowKey = monthKey(new Date());
    const list = [...state.bills].sort((a, b) => a.day - b.day);
    body = `<div class="card">${list.length ? list.map(b => {
      const paid = b.paid && b.paid[nowKey];
      const due = billDueDate(b, new Date().getFullYear(), new Date().getMonth());
      const late = !paid && due < fromYmd(todayStr());
      return `<div class="row ${paid ? 'done' : ''}">${chk(paid, `data-a="bill" data-id="${b.id}"`)}<div class="grow tap" data-a="edit-bill" data-id="${b.id}"><div class="title">${esc(b.name)}</div>
        <div class="small muted">${esc(t('dueDay', { n: b.day }))}</div></div><b>${money(b.amount)}</b>${late ? `<span class="badge bad">${esc(t('overdue'))}</span>` : ''}</div>`;
    }).join('') : empty(t('bills.empty'))}</div>
    <p class="small muted" style="text-align:center">${esc(t('bills.hint'))}</p>${fab('add-bill')}`;
  }
  const monthNav = sub === 'bills' ? '' : nav;
  return `${header(t('tab.money'))}${subtabs('money', [['overview', t('m.overview')], ['expenses', t('m.expenses')], ['bills', t('m.bills')]])}${monthNav}${body}`;
}

/* ---------- More + pages ---------- */
function viewMore() {
  const items = [['family', '📅', t('p.family'), t('p.family.d')], ['kids', '🧒', t('p.kids'), t('p.kids.d')], ['health', '💊', t('p.health'), t('p.health.d')],
    ['notes', '📝', t('p.notes'), t('p.notes.d')], ['todo', '✅', t('p.todo'), t('p.todo.d')], ['settings', '⚙️', t('p.settings'), t('p.settings.d')]];
  return `${header(t('tab.more'))}<div class="card">${items.map(([p, ico, title, d]) => `<button class="menu-item" data-a="go" data-page="${p}"><span class="ico">${ico}</span><span class="grow"><div class="title">${esc(title)}</div><div class="small muted">${esc(d)}</div></span><span class="muted">›</span></button>`).join('')}</div>
  <p class="small muted" style="text-align:center">Wifebook · ${esc(t('privacy'))}</p>`;
}

function pageFamily() {
  const [y, m] = ui.calMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1); const lead = (first.getDay() + 6) % 7; const dim = daysInMonth(y, m - 1);
  let cells = MON_FIRST.map(d => `<div class="h">${esc(dayName(d, 'short'))}</div>`).join('') + '<span></span>'.repeat(lead);
  const today = todayStr();
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const has = eventsOn(ds).some(e => e.src !== 'schedule');
    cells += `<button data-a="cal-sel" data-date="${ds}" class="${ds === ui.calSel ? 'sel' : ''} ${ds === today ? 'today' : ''}">${d}${has ? '<span class="dot"></span>' : ''}</button>`;
  }
  const evs = eventsOn(ui.calSel);
  return `${header(t('p.family'))}
    <div class="card"><div class="week-nav"><button class="iconbtn" data-a="cal-month" data-d="-1" aria-label="prev">‹</button><span>${esc(fmtMonth(first))}</span><button class="iconbtn" data-a="cal-month" data-d="1" aria-label="next">›</button></div>
    <div class="cal">${cells}</div></div>
    <div class="card"><div class="card-h"><h2>${esc(fmtDate(fromYmd(ui.calSel), { weekday: 'long', day: 'numeric', month: 'long' }))}</h2></div>
    ${evs.length ? evs.map(e => `<div class="row ${e.id ? 'tap' : ''}" ${e.id ? `data-a="edit-event" data-id="${e.id}"` : ''}><span class="grow title">${esc(e.title)}${e.time ? ` <span class="muted small">${esc(e.time)}</span>` : ''}</span><span class="badge">${esc(t('ev.' + e.type))}</span></div>`).join('') : empty(t('cal.none'))}</div>${fab('add-event')}`;
}

function pageKids() {
  const kidName = id => (state.kids.find(k => k.id === id) || {}).name || '';
  const sched = [...state.schedule].sort((a, b) => MON_FIRST.indexOf(+a.day) - MON_FIRST.indexOf(+b.day) || (a.time || '').localeCompare(b.time || ''));
  const vacc = [...state.vaccines].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  return `${header(t('p.kids'))}
  <div class="card">${cardHead(t('kids.profiles'))}${state.kids.length ? state.kids.map(k => `<div class="row tap" data-a="edit-kid" data-id="${k.id}"><div class="grow"><div class="title">${esc(k.name)}</div>
    <div class="small muted">${k.birth ? esc(t('age', { n: ageOf(k.birth) })) + ' · ' + esc(fmtDate(fromYmd(k.birth), { day: 'numeric', month: 'long', year: 'numeric' })) : ''}</div></div></div>`).join('') : empty(t('kids.empty'))}
    <button class="btn block" style="margin-top:8px" data-a="add-kid">+ ${esc(t('kids.add'))}</button></div>
  <div class="card">${cardHead(t('kids.schedule'))}${sched.length ? sched.map(s => `<div class="row tap" data-a="edit-sched" data-id="${s.id}"><div class="grow"><div class="title">${esc(s.title)}</div><div class="small muted">${esc(kidName(s.kid))}</div></div>
    <span class="badge">${esc(dayName(s.day, 'short'))}${s.time ? ' ' + esc(s.time) : ''}</span></div>`).join('') : empty(t('sched.empty'))}
    ${state.kids.length ? `<button class="btn block" style="margin-top:8px" data-a="add-sched">+ ${esc(t('kids.addSched'))}</button>` : ''}</div>
  <div class="card">${cardHead(t('kids.vaccines'))}${vacc.length ? vacc.map(v => `<div class="row ${v.done ? 'done' : ''}">${chk(v.done, `data-a="vacc" data-id="${v.id}"`)}<div class="grow tap" data-a="edit-vacc" data-id="${v.id}"><div class="title">${esc(v.name)}</div>
    <div class="small muted">${esc(kidName(v.kid))}${v.date ? ' · ' + esc(fmtDate(fromYmd(v.date), { day: 'numeric', month: 'short', year: 'numeric' })) : ''}</div></div></div>`).join('') : empty(t('vacc.empty'))}
    ${state.kids.length ? `<button class="btn block" style="margin-top:8px" data-a="add-vacc">+ ${esc(t('kids.addVacc'))}</button>` : ''}</div>`;
}
function ageOf(birth) {
  const b = fromYmd(birth); const n = new Date(); let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return Math.max(0, a);
}

function pageHealth() {
  const sub = ui.sub.health; const today = todayStr();
  let body = '';
  if (sub === 'meds') {
    body = `<div class="card"><div class="card-h"><h2>${esc(t('health.today'))}</h2></div>${medsFor(today).length ? medsFor(today).map(m => `<div class="row ${m.taken ? 'done' : ''}">${chk(m.taken, `data-a="med" data-key="${esc(m.key)}"`)}<span class="grow title">${esc(m.med.name)}<div class="small muted">${esc(m.med.person || '')}</div></span><span class="badge">${esc(m.time)}</span></div>`).join('') : empty(t('meds.none'))}</div>
    <div class="card"><div class="card-h"><h2>${esc(t('health.all'))}</h2></div>${state.meds.length ? state.meds.map(m => `<div class="row tap" data-a="edit-med" data-id="${m.id}"><div class="grow"><div class="title">${esc(m.name)} ${m.dose ? `<span class="muted small">${esc(m.dose)}</span>` : ''}</div><div class="small muted">${esc(m.person || '')} · ${esc(m.times || '')}</div></div></div>`).join('') : empty(t('meds.empty'))}</div>${fab('add-med')}`;
  } else {
    const list = [...state.healthNotes].sort((a, b) => b.date.localeCompare(a.date));
    body = `<div class="card">${list.length ? list.map(n => `<div class="row tap" data-a="edit-hnote" data-id="${n.id}"><div class="grow"><div class="title">${esc(n.person || t('family'))}</div><div class="note-text">${esc(n.text)}</div></div><span class="small muted">${esc(fmtDate(fromYmd(n.date), { day: 'numeric', month: 'short' }))}</span></div>`).join('') : empty(t('hnotes.empty'))}</div>${fab('add-hnote')}`;
  }
  return `${header(t('p.health'))}${subtabs('health', [['meds', t('health.meds')], ['notes', t('health.notes')]])}${body}`;
}

function pageNotes() {
  const list = [...state.notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.id).localeCompare(String(a.id)));
  return `${header(t('p.notes'))}${list.length ? list.map(n => `<div class="card tap" data-a="edit-note" data-id="${n.id}"><div class="card-h"><h2>${n.pinned ? '<span class="pin">📌</span> ' : ''}${esc(n.title || t('untitled'))}</h2></div><div class="note-text">${esc(n.text)}</div></div>`).join('') : `<div class="card">${empty(t('notes.empty'))}</div>`}${fab('add-note')}`;
}

function pageTodo() {
  const open = state.todos.filter(x => !x.done); const done = state.todos.filter(x => x.done);
  const item = x => `<div class="row ${x.done ? 'done' : ''}">${chk(x.done, `data-a="todo" data-id="${x.id}"`)}<span class="grow title tap" data-a="edit-todo" data-id="${x.id}">${esc(x.text)}</span></div>`;
  return `${header(t('p.todo'))}<form class="inline-add" data-form="todo"><input name="text" placeholder="${esc(t('todo.ph'))}" required autocomplete="off"><button class="btn primary" aria-label="${esc(t('add'))}">+</button></form>
    <div class="card">${open.length ? open.map(item).join('') : empty(t('todo.empty'))}</div>
    ${done.length ? `<div class="card"><div class="card-h"><h2>${esc(t('done'))}</h2><button class="more" data-a="todo-clear">${esc(t('todo.clear'))}</button></div>${done.map(item).join('')}</div>` : ''}`;
}

function pageSettings() {
  const s = state.settings;
  const notifSupported = 'Notification' in window;
  const perm = notifSupported ? Notification.permission : 'unsupported';
  const seg = (name, val, items) => `<div class="seg">${items.map(([v, l]) => `<button class="${val === v ? 'on' : ''}" data-a="setting" data-k="${name}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  return `${header(t('p.settings'))}
  <div class="card"><h3>${esc(t('s.profile'))}</h3>
    <div class="field"><label>${esc(t('s.name'))}</label><input id="set-name" value="${esc(s.name)}" placeholder="${esc(t('s.namePh'))}" data-change="name"></div>
    <div class="field"><label>${esc(t('s.currency'))}</label><input id="set-cur" value="${esc(s.currency)}" maxlength="5" data-change="currency"></div>
    <label class="small muted">${esc(t('s.language'))}</label>${seg('lang', s.lang, [['en', 'English'], ['ms', 'Bahasa Malaysia']])}</div>
  <div class="card"><h3>${esc(t('s.appearance'))}</h3>
    <label class="small muted">${esc(t('s.mode'))}</label>${seg('mode', s.mode, [['auto', t('s.auto')], ['light', t('s.light')], ['dark', t('s.dark')]])}
    <label class="small muted">${esc(t('s.accent'))}</label>
    <div class="swatches" style="margin:8px 0 16px">${ACCENTS.map(a => `<button class="swatch ${s.accent === a ? 'on' : ''}" data-a="setting" data-k="accent" data-v="${a}" style="background:${ACCENT_HEX[a]}" aria-label="${a}"></button>`).join('')}</div>
    <label class="small muted">${esc(t('s.font'))}</label>${seg('font', s.font, [['sm', t('s.small')], ['md', t('s.medium')], ['lg', t('s.large')]])}</div>
  <div class="card"><h3>${esc(t('s.notifications'))}</h3>
    ${!notifSupported ? `<p class="small muted">${esc(t('s.notifUnsupported'))}</p>` : `
    <div class="row"><span class="grow title">${esc(t('s.notifEnable'))}<div class="small muted">${esc(perm === 'denied' ? t('s.notifDenied') : t('s.notifHint'))}</div></span>${chk(s.notify && perm === 'granted', 'data-a="notif"')}</div>
    <div class="field" style="margin-top:8px"><label>${esc(t('s.remindTime'))}</label><input type="time" value="${esc(s.remindTime)}" data-change="remindTime"></div>`}</div>
  <div class="card"><h3>${esc(t('s.data'))}</h3><p class="small muted" style="margin-bottom:12px">${esc(t('s.dataDesc'))}</p>
    <div class="grid2"><button class="btn" data-a="backup">${esc(t('s.backup'))}</button><button class="btn" data-a="restore">${esc(t('s.restore'))}</button></div>
    <input type="file" id="restore-file" accept="application/json,.json" hidden>
    <button class="btn danger block" style="margin-top:10px" data-a="reset">${esc(t('s.reset'))}</button></div>
  ${installPrompt && !isStandalone() ? `<button class="btn primary block" data-a="install" style="margin-bottom:12px">${esc(t('install.btn'))}</button>` : ''}
  <p class="small muted" style="text-align:center">Wifebook v1.0</p>`;
}
const ACCENT_HEX = { rose: '#d9577b', coral: '#e2674a', sand: '#b8893f', sage: '#5b9a78', teal: '#2f9aa3', ocean: '#3f7fd1', lavender: '#8a6fd1', plum: '#a8467f' };

/* ====================================================================
   Render & theme
==================================================================== */
function viewWelcome() {
  const lang = state.settings.lang;
  return `<section class="welcome">
    <div class="w-logo"><img src="icons/icon-192.png" width="84" height="84" alt=""></div>
    <h1>${esc(t('welcome.title'))}</h1>
    <p class="muted">${esc(t('welcome.sub'))}</p>
    <form data-form="welcome">
      <div class="seg" style="margin-top:22px">${[['en', 'English'], ['ms', 'Bahasa Malaysia']].map(([v, l]) => `<button type="button" class="${lang === v ? 'on' : ''}" data-a="wlang" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="field"><label for="w-name">${esc(t('welcome.nameLabel'))}</label>
        <input id="w-name" name="name" value="${esc(ui.draftName || '')}" placeholder="${esc(t('welcome.namePh'))}" required maxlength="40" autocomplete="given-name" autofocus></div>
      <button class="btn primary block" style="padding:14px">${esc(t('welcome.start'))}</button>
    </form></section>`;
}

const TABS = [['home', viewHome], ['kitchen', viewKitchen], ['chores', viewChores], ['money', viewMoney], ['more', viewMore]];
const PAGES = { family: pageFamily, kids: pageKids, health: pageHealth, notes: pageNotes, todo: pageTodo, settings: pageSettings };

function applyTheme() {
  const s = state.settings; const root = document.documentElement;
  const dark = s.mode === 'dark' || (s.mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.accent = s.accent; root.dataset.font = s.font;
  root.lang = s.lang === 'ms' ? 'ms' : 'en';
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = dark ? '#121214' : ACCENT_HEX[s.accent] || '#d9577b';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

const POWERED = '<p class="powered">Powered by <b>fareezio</b></p>';
const needsWelcome = () => !state.settings.onboarded && !state.settings.name;

function render(keepScroll = true) {
  const y = window.scrollY;
  applyTheme();
  if (needsWelcome()) {
    $('#view').innerHTML = viewWelcome() + POWERED; $('#nav').innerHTML = '';
    window.scrollTo(0, 0); return;
  }
  const fn = ui.page ? PAGES[ui.page] : TABS.find(([k]) => k === ui.tab)[1];
  $('#view').innerHTML = fn() + POWERED;
  $('#nav').innerHTML = `<div class="inner">${TABS.map(([k]) => `<button class="${(ui.page ? 'more' : ui.tab) === k ? 'on' : ''}" data-a="nav" data-tab="${k}" aria-label="${esc(t('tab.' + k))}">${svg(k)}<span>${esc(t('tab.' + k))}</span></button>`).join('')}</div>`;
  window.scrollTo(0, keepScroll ? y : 0);
}
const mutate = fn => { fn(); save(); render(); };

/* ====================================================================
   Forms (bottom sheet)
==================================================================== */
let currentForm = null;
function openForm(cfg) {
  currentForm = cfg;
  const fieldHtml = f => {
    const val = cfg.values && cfg.values[f.name] !== undefined ? cfg.values[f.name] : (f.def ?? '');
    const id = `f_${f.name}`;
    const sh = f.showIf ? ` data-showif="${f.showIf.join(':')}"` : '';
    if (f.type === 'checkbox') return `<div class="field check"${sh}><label><input type="checkbox" name="${f.name}" ${val ? 'checked' : ''}> ${esc(f.label)}</label></div>`;
    let input;
    if (f.type === 'textarea') input = `<textarea id="${id}" name="${f.name}" ${f.required ? 'required' : ''} placeholder="${esc(f.ph || '')}">${esc(val)}</textarea>`;
    else if (f.type === 'select') input = `<select id="${id}" name="${f.name}">${f.options.map(o => `<option value="${esc(o.v)}" ${String(o.v) === String(val) ? 'selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
    else input = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(val)}" ${f.required ? 'required' : ''} ${f.type === 'number' ? 'step="any" inputmode="decimal"' : ''} ${f.list ? `list="dl_${f.name}"` : ''} placeholder="${esc(f.ph || '')}" autocomplete="off">${f.list ? `<datalist id="dl_${f.name}">${f.list.map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}`;
    return `<div class="field"${sh}><label for="${id}">${esc(f.label)}</label>${input}</div>`;
  };
  $('#modal').innerHTML = `<div class="sheet-bg" data-a="close-modal"></div><form class="sheet" id="sheet-form"><h3>${esc(cfg.title)}</h3>${cfg.fields.map(fieldHtml).join('')}
    <div class="sheet-actions">${cfg.onDelete ? `<button type="button" class="btn danger" data-a="form-delete">${esc(t('delete'))}</button>` : ''}<button type="button" class="btn ghost" data-a="close-modal">${esc(t('cancel'))}</button><button class="btn primary">${esc(t('save'))}</button></div></form>`;
  $('#modal').classList.add('open');
  syncShow($('#sheet-form'));
  const first = $('#sheet-form input:not([type=checkbox]), #sheet-form textarea');
  if (first && !cfg.values) setTimeout(() => first.focus(), 50);
}
function syncShow(form) {
  form.querySelectorAll('[data-showif]').forEach(w => {
    const [k, v] = w.dataset.showif.split(':');
    w.hidden = form.elements[k].value !== v;
  });
}
function closeModal() { $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; currentForm = null; installSheetOpen = false; }
function readForm(form) {
  const out = {};
  currentForm.fields.forEach(f => {
    const el = form.elements[f.name];
    if (f.type === 'checkbox') out[f.name] = el.checked;
    else if (f.type === 'number') out[f.name] = num(el.value);
    else out[f.name] = (el.value || '').trim();
  });
  return out;
}
let confirmRes = null;
function askConfirm(msg) {
  return new Promise(res => {
    confirmRes = res;
    $('#modal').innerHTML = `<div class="sheet-bg" data-a="confirm-no"></div><div class="sheet"><h3>${esc(msg)}</h3><div class="sheet-actions"><button class="btn ghost" data-a="confirm-no">${esc(t('cancel'))}</button><button class="btn danger" data-a="confirm-yes">OK</button></div></div>`;
    $('#modal').classList.add('open');
  });
}
const settleConfirm = v => { const r = confirmRes; confirmRes = null; closeModal(); if (r) r(v); };
const confirmDel = () => askConfirm(t('confirmDelete'));
const byId = (arr, id) => arr.find(x => x.id === id);

// Generic add/edit helper for simple collections.
function editor(key, id, cfg) {
  const arr = state[key];
  const item = id ? byId(arr, id) : null;
  openForm({
    title: item ? cfg.editTitle : cfg.addTitle,
    fields: cfg.fields(item), values: item ? cfg.toForm ? cfg.toForm(item) : item : (cfg.defaults ? cfg.defaults() : undefined),
    onSave: v => mutate(() => {
      const data = cfg.fromForm ? cfg.fromForm(v, item) : v;
      if (item) Object.assign(item, data); else arr.push({ id: uid(), ...data });
    }),
    onDelete: item ? async () => { if (await confirmDel()) mutate(() => { state[key] = arr.filter(x => x.id !== id); }); } : null,
  });
}

const kidOptions = () => state.kids.map(k => ({ v: k.id, l: k.name }));
const dayOptions = () => MON_FIRST.map(d => ({ v: d, l: dayName(d, 'long') }));

const EDITORS = {
  recipe: id => editor('recipes', id, {
    addTitle: t('recipe.add'), editTitle: t('recipe.edit'),
    fields: () => [{ name: 'name', label: t('f.name'), required: true }, { name: 'ingredients', label: t('f.ingredients'), type: 'textarea', ph: t('f.ingredientsPh') }, { name: 'notes', label: t('f.notes'), type: 'textarea' }],
  }),
  grocery: id => editor('grocery', id, {
    addTitle: t('add'), editTitle: t('edit'),
    fields: () => [{ name: 'name', label: t('f.name'), required: true }, { name: 'cat', label: t('f.category'), type: 'select', options: optList(GROCERY_CATS, 'cat.') }],
  }),
  pantry: id => editor('pantry', id, {
    addTitle: t('pantry.add'), editTitle: t('edit'),
    fields: () => [{ name: 'name', label: t('f.name'), required: true }, { name: 'qty', label: t('f.qty'), ph: t('f.qtyPh') }, { name: 'expiry', label: t('f.expiry'), type: 'date' }],
  }),
  chore: id => editor('chores', id, {
    addTitle: t('chore.add'), editTitle: t('chore.edit'),
    defaults: () => ({ date: ui.choreDate || todayStr() }),
    fields: () => [{ name: 'title', label: t('f.title'), required: true }, { name: 'date', label: t('f.date'), type: 'date', required: true }],
    toForm: c => ({ title: c.title, date: c.date }),
    fromForm: (v, item) => ({ title: v.title, date: v.date, done: item ? item.done : false }),
  }),
  expense: id => editor('expenses', id, {
    addTitle: t('exp.add'), editTitle: t('exp.edit'),
    defaults: () => ({ type: 'expense', date: todayStr(), cat: 'groceries' }),
    fields: () => [{ name: 'type', label: t('f.type'), type: 'select', options: [{ v: 'expense', l: t('expense') }, { v: 'income', l: t('income') }] },
      { name: 'amount', label: t('f.amount'), type: 'number', required: true }, { name: 'date', label: t('f.date'), type: 'date', required: true },
      { name: 'cat', label: t('f.category'), type: 'select', options: optList(EXPENSE_CATS, 'cat.') }, { name: 'note', label: t('f.note') }],
  }),
  bill: id => editor('bills', id, {
    addTitle: t('bill.add'), editTitle: t('edit'),
    defaults: () => ({ day: 1 }),
    fields: () => [{ name: 'name', label: t('f.name'), required: true, ph: t('f.billPh') }, { name: 'amount', label: t('f.amount'), type: 'number', required: true },
      { name: 'day', label: t('f.dueDay'), type: 'select', options: Array.from({ length: 31 }, (_, i) => ({ v: i + 1, l: String(i + 1) })) }],
    fromForm: (v, item) => ({ name: v.name, amount: v.amount, day: +v.day, paid: item ? item.paid : {} }),
  }),
  event: id => editor('events', id, {
    addTitle: t('ev.add'), editTitle: t('edit'),
    defaults: () => ({ date: ui.calSel, type: 'event' }),
    fields: () => [{ name: 'title', label: t('f.title'), required: true }, { name: 'date', label: t('f.date'), type: 'date', required: true }, { name: 'time', label: t('f.time'), type: 'time' },
      { name: 'type', label: t('f.type'), type: 'select', options: [{ v: 'event', l: t('ev.event') }, { v: 'appointment', l: t('ev.appointment') }, { v: 'birthday', l: t('ev.birthday') }] },
      { name: 'yearly', label: t('f.yearly'), type: 'checkbox' }],
  }),
  kid: id => editor('kids', id, {
    addTitle: t('kids.add'), editTitle: t('edit'),
    fields: () => [{ name: 'name', label: t('f.name'), required: true }, { name: 'birth', label: t('f.birth'), type: 'date' }],
  }),
  sched: id => editor('schedule', id, {
    addTitle: t('kids.addSched'), editTitle: t('edit'), defaults: () => ({ day: 1, kid: state.kids[0] && state.kids[0].id }),
    fields: () => [{ name: 'kid', label: t('f.child'), type: 'select', options: kidOptions() }, { name: 'title', label: t('f.title'), required: true, ph: t('f.schedPh') },
      { name: 'day', label: t('f.day'), type: 'select', options: dayOptions() }, { name: 'time', label: t('f.time'), type: 'time' }],
  }),
  vacc: id => editor('vaccines', id, {
    addTitle: t('kids.addVacc'), editTitle: t('edit'), defaults: () => ({ kid: state.kids[0] && state.kids[0].id, date: todayStr() }),
    fields: () => [{ name: 'kid', label: t('f.child'), type: 'select', options: kidOptions() }, { name: 'name', label: t('f.name'), required: true, ph: t('f.vaccPh') },
      { name: 'date', label: t('f.date'), type: 'date' }],
    fromForm: (v, item) => ({ ...v, done: item ? item.done : false }),
  }),
  med: id => editor('meds', id, {
    addTitle: t('med.add'), editTitle: t('edit'),
    fields: () => [{ name: 'name', label: t('f.name'), required: true }, { name: 'dose', label: t('f.dose'), ph: t('f.dosePh') }, { name: 'person', label: t('f.person'), ph: t('f.personPh') },
      { name: 'times', label: t('f.times'), ph: '08:00, 20:00', required: true }],
    fromForm: v => ({ ...v, times: v.times.split(/[,\s]+/).filter(x => /^\d{1,2}:\d{2}$/.test(x)).map(x => x.padStart(5, '0')).join(',') }),
  }),
  hnote: id => editor('healthNotes', id, {
    addTitle: t('hnote.add'), editTitle: t('edit'), defaults: () => ({ date: todayStr() }),
    fields: () => [{ name: 'person', label: t('f.person'), ph: t('f.personPh') }, { name: 'date', label: t('f.date'), type: 'date' }, { name: 'text', label: t('f.notes'), type: 'textarea', required: true }],
  }),
  note: id => editor('notes', id, {
    addTitle: t('note.add'), editTitle: t('edit'),
    fields: () => [{ name: 'title', label: t('f.title') }, { name: 'text', label: t('f.notes'), type: 'textarea' }, { name: 'pinned', label: t('f.pin'), type: 'checkbox' }],
  }),
  todo: id => editor('todos', id, {
    addTitle: t('add'), editTitle: t('edit'),
    fields: () => [{ name: 'text', label: t('f.title'), required: true }],
    fromForm: (v, item) => ({ text: v.text, done: item ? item.done : false }),
  }),
};

function openDay(ds) {
  const m = state.meals[ds] || {};
  const names = state.recipes.map(r => r.name);
  openForm({
    title: fmtDate(fromYmd(ds), { weekday: 'long', day: 'numeric', month: 'long' }),
    fields: SLOTS.map(s => ({ name: s, label: t('meal.' + s), list: names })), values: { breakfast: m.breakfast || '', lunch: m.lunch || '', dinner: m.dinner || '' },
    onSave: v => mutate(() => { if (v.breakfast || v.lunch || v.dinner) state.meals[ds] = v; else delete state.meals[ds]; }),
    onDelete: state.meals[ds] ? () => mutate(() => { delete state.meals[ds]; }) : null,
  });
}

/* ====================================================================
   Events (delegated)
==================================================================== */
const A = {
  toplang: () => { state.settings.lang = state.settings.lang === 'en' ? 'ms' : 'en'; save(); render(); },
  toptheme: () => { state.settings.mode = isDark() ? 'light' : 'dark'; save(); render(); },
  qa: el => {
    const q = el.dataset.q;
    if (q === 'expense') EDITORS.expense();
    else if (q === 'grocery') EDITORS.grocery();
    else if (q === 'chore') EDITORS.chore();
    else if (q === 'meal') openDay(todayStr());
    else if (q === 'note') EDITORS.note();
    else if (q === 'event') { ui.calSel = todayStr(); EDITORS.event(); }
    else if (q === 'todo') { ui.page = 'todo'; render(false); }
    else if (q === 'med') EDITORS.med();
  },
  wlang: el => { const i = $('#w-name'); ui.draftName = i ? i.value : ''; state.settings.lang = el.dataset.v; save(); render(); },
  nav: el => { ui.tab = el.dataset.tab; ui.page = null; render(false); },
  go: el => { ui.page = el.dataset.page; render(false); },
  back: () => { ui.page = null; ui.tab = 'more'; render(false); },
  sub: el => { ui.sub[el.dataset.k] = el.dataset.v; render(); },
  'close-modal': closeModal,
  'confirm-yes': () => settleConfirm(true),
  'confirm-no': () => settleConfirm(false),
  'form-delete': () => { const f = currentForm; closeModal(); if (f && f.onDelete) f.onDelete(); },
  'open-day': el => openDay(el.dataset.date),
  week: el => { const d = +el.dataset.d; ui.weekOffset = d === 0 ? 0 : ui.weekOffset + d; render(); },
  month: el => { const [y, m] = ui.month.split('-').map(Number); ui.month = monthKey(new Date(y, m - 1 + +el.dataset.d, 1)); render(); },
  'cal-month': el => { const [y, m] = ui.calMonth.split('-').map(Number); ui.calMonth = monthKey(new Date(y, m - 1 + +el.dataset.d, 1)); render(); },
  'cal-sel': el => { ui.calSel = el.dataset.date; render(); },
  'goto-grocery': () => { ui.tab = 'kitchen'; ui.sub.kitchen = 'grocery'; ui.page = null; render(false); },
  // toggles
  chore: el => mutate(() => { const c = byId(state.chores, el.dataset.id); c.done = !c.done; }),
  'chore-del': async el => { if (await confirmDel()) mutate(() => { state.chores = state.chores.filter(c => c.id !== el.dataset.id); }); },
  'chore-clear': async () => {
    const start = weekStart(ui.choreWeek); const days = new Set(Array.from({ length: 7 }, (_, i) => ymd(addDays(start, i))));
    if (await askConfirm(t('chores.clearConfirm'))) mutate(() => { state.chores = state.chores.filter(c => !days.has(c.date)); });
  },
  'chore-week': el => { const d = +el.dataset.d; ui.choreWeek = d === 0 ? 0 : ui.choreWeek + d; render(); },
  'add-chore-day': el => { ui.choreDate = el.dataset.date; EDITORS.chore(); ui.choreDate = null; },
  'chore-copy': () => {
    const start = weekStart(ui.choreWeek); let n = 0;
    mutate(() => {
      for (let i = 0; i < 7; i++) {
        const from = ymd(addDays(start, i)); const to = ymd(addDays(start, i + 7));
        choresFor(from).forEach(c => {
          if (!state.chores.some(x => x.date === to && x.title === c.title)) { state.chores.push({ id: uid(), title: c.title, date: to, done: false }); n++; }
        });
      }
    });
    toast(t('chores.copied', { n }));
  },
  med: el => mutate(() => { const d = todayStr(); const k = el.dataset.key; state.medTaken[d] = state.medTaken[d] || {}; if (state.medTaken[d][k]) delete state.medTaken[d][k]; else state.medTaken[d][k] = true; }),
  bill: el => mutate(() => { const b = byId(state.bills, el.dataset.id); const k = monthKey(new Date()); b.paid = b.paid || {}; if (b.paid[k]) delete b.paid[k]; else b.paid[k] = true; }),
  vacc: el => mutate(() => { const v = byId(state.vaccines, el.dataset.id); v.done = !v.done; }),
  todo: el => mutate(() => { const x = byId(state.todos, el.dataset.id); x.done = !x.done; }),
  'todo-clear': () => mutate(() => { state.todos = state.todos.filter(x => !x.done); }),
  'grocery-toggle': el => mutate(() => { const g = byId(state.grocery, el.dataset.id); g.done = !g.done; }),
  'grocery-clear': () => mutate(() => { state.grocery = state.grocery.filter(g => !g.done); }),
  'recipe-to-grocery': el => {
    const r = byId(state.recipes, el.dataset.id);
    const lines = String(r.ingredients || '').split('\n').map(s => s.trim()).filter(Boolean);
    let added = 0;
    mutate(() => lines.forEach(l => {
      if (!state.grocery.some(g => !g.done && g.name.toLowerCase() === l.toLowerCase())) { state.grocery.push({ id: uid(), name: l, cat: 'other', done: false }); added++; }
    }));
    toast(t('addedToGrocery', { n: added }));
  },
  'set-budget': () => openForm({
    title: t('budget'), fields: [{ name: 'budget', label: t('budget.monthly'), type: 'number' }], values: { budget: state.budget || '' },
    onSave: v => mutate(() => { state.budget = Math.max(0, v.budget); }),
  }),
  // settings
  setting: el => { mutate(() => { state.settings[el.dataset.k] = el.dataset.v; }); },
  notif: async () => {
    if (state.settings.notify) { mutate(() => { state.settings.notify = false; }); return; }
    const perm = await Notification.requestPermission();
    mutate(() => { state.settings.notify = perm === 'granted'; });
    if (perm === 'granted') notify(t('app.name'), t('notif.on'), 'welcome');
  },
  backup: () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `wifebook-backup-${todayStr()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(t('backup.done'));
  },
  restore: () => $('#restore-file').click(),
  reset: async () => { if (await askConfirm(t('reset.confirm'))) { resetAll(); render(); toast(t('reset.done')); } },
  install: async () => {
    if (!installPrompt) return;
    installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; render();
  },
  'install-go': async () => {
    const ev = installPrompt; if (!ev) return;
    closeModal(); installPrompt = null;
    try { ev.prompt(); const r = await ev.userChoice; if (!r || r.outcome !== 'accepted') snoozeInstall(2); } catch { /* ignore */ }
    render();
  },
  'install-later': () => { snoozeInstall(2); closeModal(); },
  'install-never': () => { localStorage.setItem('wifebook:noinstall', '1'); closeModal(); render(); },
  'hide-install': () => { localStorage.setItem('wifebook:noinstall', '1'); render(); },
};
// add-xxx / edit-xxx actions map to editors
Object.keys(EDITORS).forEach(k => {
  A['add-' + k] = () => EDITORS[k]();
  A['edit-' + k] = el => EDITORS[k](el.dataset.id);
});

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el); }
});

document.addEventListener('submit', e => {
  const form = e.target;
  if (form.id === 'sheet-form') {
    e.preventDefault();
    const cfg = currentForm; const v = readForm(form);
    closeModal(); cfg.onSave(v); return;
  }
  if (form.dataset.form === 'welcome') {
    e.preventDefault();
    const name = form.elements.name.value.trim(); if (!name) return;
    mutate(() => { state.settings.name = name; state.settings.onboarded = true; });
    return;
  }
  if (form.dataset.form === 'grocery') {
    e.preventDefault();
    const name = form.elements.name.value.trim(); if (!name) return;
    mutate(() => state.grocery.push({ id: uid(), name, cat: form.elements.cat.value, done: false }));
    const input = $('form[data-form="grocery"] input[name="name"]'); input && input.focus();
  } else if (form.dataset.form === 'todo') {
    e.preventDefault();
    const text = form.elements.text.value.trim(); if (!text) return;
    mutate(() => state.todos.push({ id: uid(), text, done: false }));
    const input = $('form[data-form="todo"] input[name="text"]'); input && input.focus();
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  if (el.form && el.form.id === 'sheet-form') syncShow(el.form);
  if (el.id === 'restore-file' && el.files[0]) {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data !== 'object' || !data.settings) throw new Error('bad');
        if (await askConfirm(t('restore.confirm'))) { replaceAll(data); render(); toast(t('restore.done')); }
      } catch { toast(t('restore.bad')); }
    };
    reader.readAsText(el.files[0]);
    el.value = '';
  } else if (el.dataset.change) {
    const k = el.dataset.change;
    state.settings[k] = k === 'currency' ? (el.value.trim() || 'RM') : el.value.trim();
    save(); toast(t('saved'));
  }
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (confirmRes) settleConfirm(false); else if (currentForm) closeModal(); } });
window.addEventListener('wifebook:savefail', () => toast('Could not save data (storage full or blocked).'));

/* ====================================================================
   Notifications (work while the app is open or installed)
==================================================================== */
async function notify(title, body, tag) {
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    const opts = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
    if (reg) reg.showNotification(title, opts); else new Notification(title, opts);
  } catch (e) { console.warn('notify failed', e); }
}

function tick() {
  if (!state.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = new Date(); const today = ymd(now); const mins = now.getHours() * 60 + now.getMinutes();
  let sent = {}; try { sent = JSON.parse(localStorage.getItem('wifebook:sent') || '{}'); } catch { /* ignore */ }
  if (sent.date !== today) sent = { date: today, keys: [] };
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const fire = (key, title, body, windowMin) => {
    const at = toMin(key.split('@')[1]);
    if (mins >= at && mins - at <= windowMin && !sent.keys.includes(key)) { sent.keys.push(key); notify(title, body, key); }
  };
  medsFor(today).forEach(m => { if (!m.taken) fire(`med:${m.key}@${m.time}`, t('notif.med'), `${m.med.name}${m.med.dose ? ' ' + m.med.dose : ''}${m.med.person ? ' – ' + m.med.person : ''}`, 90); });
  const parts = [];
  const open = choresFor(today).filter(c => !c.done).length;
  if (open) parts.push(t('notif.chores', { n: open }));
  const bills = upcomingBills(2); if (bills.length) parts.push(t('notif.bills', { n: bills.length }));
  const exp = state.pantry.filter(p => p.expiry && daysUntil(p.expiry) <= 1).length; if (exp) parts.push(t('notif.expiry', { n: exp }));
  const ev = eventsOn(today).filter(e => e.src !== 'schedule').length; if (ev) parts.push(t('notif.events', { n: ev }));
  if (parts.length) fire(`daily@${state.settings.remindTime || '08:00'}`, t('notif.daily'), parts.join(' · '), 180);
  localStorage.setItem('wifebook:sent', JSON.stringify(sent));
}
setInterval(tick, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); render(); } });

/* ====================================================================
   PWA install + service worker
==================================================================== */
let installPrompt = null;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installPrompt = e;
  if (installSheetOpen) openInstallSheet(); else maybeShowInstall();
  if (!ui.page && ui.tab === 'home') render();
});
window.addEventListener('appinstalled', () => { installPrompt = null; if (installSheetOpen) closeModal(); toast(t('install.done')); render(); });

// Ask phone visitors to install: a bottom sheet on first visit, snoozed for 2 days after "Maybe later".
const isMobile = () => /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || isIOS();
const inFrame = () => { try { return window.top !== window.self; } catch { return true; } };
const installSnoozed = () => !!localStorage.getItem('wifebook:noinstall') || Date.now() < (+localStorage.getItem('wifebook:installUntil') || 0);
const snoozeInstall = days => localStorage.setItem('wifebook:installUntil', String(Date.now() + days * 864e5));
let installSheetOpen = false;
function openInstallSheet() {
  const steps = installPrompt ? '' : `<div class="inst-steps"><b>${esc(t('inst.how'))}</b><ol>${(isIOS() ? ['inst.ios1', 'inst.ios2', 'inst.ios3'] : ['inst.and1', 'inst.and2', 'inst.and3']).map(k => `<li>${esc(t(k))}</li>`).join('')}</ol></div>`;
  $('#modal').innerHTML = `<div class="sheet-bg" data-a="install-later"></div><div class="sheet install-sheet">
    <img src="icons/icon-192.png" width="72" height="72" alt="">
    <h3>${esc(t('inst.title'))}</h3><p class="muted">${esc(t('inst.desc'))}</p>
    <ul class="inst-list"><li>${esc(t('inst.b1'))}</li><li>${esc(t('inst.b2'))}</li><li>${esc(t('inst.b3'))}</li></ul>${steps}
    <div class="sheet-actions" style="flex-direction:column">${installPrompt ? `<button class="btn primary" style="padding:14px" data-a="install-go">${esc(t('inst.go'))}</button>` : ''}
      <button class="btn ${installPrompt ? 'ghost' : 'primary'}" data-a="install-later">${esc(installPrompt ? t('inst.later') : t('inst.ok'))}</button></div>
    <button class="linkbtn" data-a="install-never">${esc(t('inst.never'))}</button></div>`;
  $('#modal').classList.add('open'); installSheetOpen = true;
}
function maybeShowInstall() {
  if (installSheetOpen || isStandalone() || inFrame() || !isMobile() || installSnoozed() || $('#modal').classList.contains('open')) return;
  openInstallSheet();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW failed', err)));
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

render();
tick();
setTimeout(maybeShowInstall, 1200);
