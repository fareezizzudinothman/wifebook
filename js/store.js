// Wifebook data store: everything lives in the phone's localStorage.
const KEY = 'wifebook:v1';

export const defaults = () => ({
  v: 1,
  settings: {
    name: '', lang: 'en', mode: 'auto', accent: 'rose', font: 'md',
    currency: 'RM', onboarded: false, notify: false, remindTime: '08:00',
  },
  meals: {},        // { 'YYYY-MM-DD': {breakfast, lunch, dinner} }
  recipes: [],      // {id, name, ingredients, notes}
  grocery: [],      // {id, name, cat, done}
  pantry: [],       // {id, name, qty, expiry}
  chores: [],       // {id, title, date, done}
  expenses: [],     // {id, type: expense|income, date, amount, cat, note}
  budget: 0,
  bills: [],        // {id, name, amount, day, paid:{'YYYY-MM':true}}
  events: [],       // {id, title, date, time, type, yearly}
  kids: [],         // {id, name, birth}
  schedule: [],     // {id, kid, day, time, title}
  vaccines: [],     // {id, kid, name, date, done}
  meds: [],         // {id, person, name, dose, times:'08:00,20:00'}
  medTaken: {},     // { date: {'medId|time': true} }
  healthNotes: [],  // {id, person, text, date}
  notes: [],        // {id, title, text, pinned}
  todos: [],        // {id, text, done}
});

function merge(base, data) {
  const out = { ...base, ...data };
  out.settings = { ...base.settings, ...(data && data.settings) };
  return out;
}

export let state = defaults();

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = merge(defaults(), JSON.parse(raw));
    migrateChores();
  } catch (e) { console.warn('load failed', e); }
  return state;
}

let failedOnce = false;
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    if (!failedOnce) { failedOnce = true; window.dispatchEvent(new Event('wifebook:savefail')); }
  }
}

export function replaceAll(data) {
  state = merge(defaults(), data);
  save();
  return state;
}

export function resetAll() {
  const settings = state.settings;
  state = defaults();
  state.settings = settings;
  save();
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- date helpers (local time, 'YYYY-MM-DD') ----------
const p2 = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const fromYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate(); // m: 0-based
export const todayStr = () => ymd(new Date());
export const daysUntil = s => Math.round((fromYmd(s) - fromYmd(todayStr())) / 86400000);
export const monthKey = d => ymd(d).slice(0, 7);

// v1 chores repeated (daily/weekly/monthly); now each chore belongs to one exact date.
function migrateChores() {
  if (!state.chores.some(c => c.freq)) return;
  const out = []; const now = new Date(); const mon = addDays(now, -((now.getDay() + 6) % 7));
  state.chores.forEach(c => {
    if (!c.freq) { out.push(c); return; }
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i); const ds = ymd(d);
      const due = c.freq === 'daily' || (c.freq === 'weekly' && +c.day === d.getDay()) ||
        (c.freq === 'monthly' && Math.min(+c.day || 1, daysInMonth(d.getFullYear(), d.getMonth())) === d.getDate());
      if (due) out.push({ id: uid(), title: c.title, date: ds, done: !!(c.done && c.done[ds]) });
    }
  });
  state.chores = out;
  save();
}
