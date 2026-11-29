// 保存はこのPCの中（アドインのlocalStorage）だけ。
// Microsoft 365 / Google などのアカウントやサーバーには一切送らない。

const KEY = 'excel-otasuke:v1';
const MAX_SESSIONS = 30;
const MAX_EVENTS_PER_SESSION = 5000;
const DAY = 24 * 60 * 60 * 1000;

export const DEFAULT_SETTINGS = {
  platform: 'auto', // 'auto' | 'win' | 'mac'
  recordFormulas: true, // 入力した数式を記録する
  recordValues: false, // 入力した値（文字や数字）を記録する
  recordSelection: false, // セルの選択・移動も記録する
  showHints: true, // 操作に合わせてショートカットのヒントを出す
  retentionDays: 7, // 0 = 保存しない（アドインを閉じたら消える）
};

let memory = { settings: { ...DEFAULT_SETTINGS }, sessions: [], favorites: [] };

function safeGet() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function safeSet(value) {
  try {
    if (value === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, value);
    return true;
  } catch {
    return false;
  }
}

export function load() {
  const raw = safeGet();
  if (raw) {
    try {
      const data = JSON.parse(raw);
      memory = {
        settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
        sessions: Array.isArray(data.sessions) ? data.sessions : [],
        favorites: Array.isArray(data.favorites) ? data.favorites : [],
      };
    } catch {
      /* 壊れていたら初期状態から */
    }
  }
  purgeOld();
  return memory;
}

export function save() {
  const days = memory.settings.retentionDays;
  // 「保存しない」設定でも、設定とお気に入りだけは残す
  const sessions = days > 0 ? memory.sessions : [];
  safeSet(JSON.stringify({ settings: memory.settings, sessions, favorites: memory.favorites }));
}

export function purgeOld(now = Date.now()) {
  const days = memory.settings.retentionDays;
  if (days > 0) {
    const limit = now - days * DAY;
    memory.sessions = memory.sessions.filter((s) => (s.endedAt || s.startedAt) >= limit);
  }
  if (memory.sessions.length > MAX_SESSIONS) {
    memory.sessions = memory.sessions.slice(-MAX_SESSIONS);
  }
}

export const state = () => memory;

export function updateSettings(patch) {
  memory.settings = { ...memory.settings, ...patch };
  purgeOld();
  save();
}

export function toggleFavorite(id) {
  const f = new Set(memory.favorites);
  f.has(id) ? f.delete(id) : f.add(id);
  memory.favorites = [...f];
  save();
}

export function newSession(meta = {}) {
  const s = {
    id: 's' + Date.now().toString(36),
    startedAt: Date.now(),
    endedAt: null,
    workbook: meta.workbook || '',
    memo: '',
    events: [],
  };
  memory.sessions.push(s);
  purgeOld();
  save();
  return s;
}

export function addEvent(session, ev) {
  if (session.events.length >= MAX_EVENTS_PER_SESSION) return false;
  session.events.push(ev);
  scheduleSave();
  return true;
}

export function endSession(session) {
  session.endedAt = Date.now();
  save();
}

export function deleteSession(id) {
  memory.sessions = memory.sessions.filter((s) => s.id !== id);
  save();
}

export function deleteAll() {
  memory.sessions = [];
  memory.favorites = [];
  memory.settings = { ...DEFAULT_SETTINGS };
  safeSet(null);
}

let timer = null;
function scheduleSave() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    save();
  }, 1000);
}

// テスト用
export function _reset(data) {
  memory = { settings: { ...DEFAULT_SETTINGS }, sessions: [], favorites: [], ...data };
}
