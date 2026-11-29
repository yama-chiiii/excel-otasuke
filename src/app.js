/* global Office, Excel */
import { CATEGORIES, SHORTCUTS, TIPS_FOR_EVENT, findShortcut } from './shortcuts.js';
import * as store from './storage.js';
import { Recorder } from './recorder.js';
import { buildMinutes, describe, hhmm } from './minutes.js';
import { demoSession } from './demo.js';

const VERSION = '0.1.0';
const $ = (sel) => document.querySelector(sel);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let inExcel = false;
let officePlatform = '';
let recorder = null;
let current = null; // 記録中のセッション
let suppressUntil = 0; // アドイン自身の操作を記録しないため
let demo = null;

// ---------------- 共通 ----------------

function toast(msg, ms = 2200) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (el.hidden = true), ms);
}

function platform() {
  const p = store.state().settings.platform;
  if (p !== 'auto') return p;
  if (officePlatform === 'Mac') return 'mac';
  if (officePlatform === 'PC') return 'win';
  return /Mac|iPhone|iPad/.test(navigator.userAgent) ? 'mac' : 'win';
}

function showTab(name) {
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  document.querySelectorAll('.panel').forEach((p) => (p.hidden = p.id !== 'tab-' + name));
  if (name === 'minutes') renderMinutesTab();
}

// 2回押しで確定するボタン（Officeアドインでは confirm() が使えないため）
function confirmButton(btn, action) {
  const label = btn.textContent;
  btn.addEventListener('click', () => {
    if (btn.dataset.armed) {
      delete btn.dataset.armed;
      btn.textContent = label;
      action();
      return;
    }
    btn.dataset.armed = '1';
    btn.textContent = 'もう一度押すと削除します';
    setTimeout(() => {
      delete btn.dataset.armed;
      btn.textContent = label;
    }, 4000);
  });
}

// ---------------- 早見表 ----------------

const ui = { cat: 'all', q: '' };

function norm(s) {
  return String(s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, ' ');
}

const KEY_PART = '(?:[A-Za-z0-9;:@`&%!=$\\-]+|＋|－|[↑↓←→]|矢印|マウスホイール)';
const KEY_STEP = new RegExp(`^${KEY_PART}(?:\\+${KEY_PART})*$`);

function renderKeys(str) {
  if (!str) return '';
  return str
    .split(' / ')
    .map((alt) =>
      alt
        .split(' → ')
        .map((step) => {
          const s = step.trim();
          if (!KEY_STEP.test(s)) return `<span class="text">${esc(s)}</span>`;
          return s
            .split('+')
            .map((k) => `<kbd>${esc(k)}</kbd>`)
            .join('<span class="op">+</span>');
        })
        .join('<span class="op">→</span>'),
    )
    .join('<span class="op">または</span>');
}

function renderCats() {
  const favs = store.state().favorites;
  const chips = [{ id: 'all', label: 'すべて' }, ...(favs.length ? [{ id: 'fav', label: '★ お気に入り' }] : []), ...CATEGORIES];
  if (ui.cat === 'fav' && !favs.length) ui.cat = 'all';
  $('#cats').innerHTML = chips
    .map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${ui.cat === c.id}">${esc(c.label)}</button>`)
    .join('');
}

function renderPlatform() {
  const p = platform();
  document.querySelectorAll('#platform-seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === p)));
}

function matches(item) {
  if (ui.cat === 'fav' && !store.state().favorites.includes(item.id)) return false;
  if (ui.cat !== 'all' && ui.cat !== 'fav' && item.cat !== ui.cat) return false;
  if (!ui.q) return true;
  const cat = CATEGORIES.find((c) => c.id === item.cat)?.label;
  const hay = norm([item.title, item.kw, cat, item.fn, item.syntax, item.how, item.win, item.mac].join(' '));
  return norm(ui.q)
    .split(' ')
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

function cardHTML(item) {
  const p = platform();
  const fav = store.state().favorites.includes(item.id);
  const cat = CATEGORIES.find((c) => c.id === item.cat)?.label || '';
  let body = '';
  if (item.cat === 'func') {
    body += `<div><code>${esc(item.syntax)}</code></div>`;
    if (item.example) body += `<p class="how">例：<code>${esc(item.example)}</code></p>`;
  } else {
    const keys = p === 'mac' ? item.mac : item.win;
    if (keys && keys !== '—') body += `<div class="keys">${renderKeys(keys)}</div>`;
    if (item.how) body += `<p class="how">📋 ${esc(item.how)}</p>`;
  }
  if (item.note) body += `<p class="note">💡 ${esc(item.note)}</p>`;
  return `<li class="card">
    <button class="fav" data-fav="${item.id}" aria-pressed="${fav}" title="お気に入り">${fav ? '★' : '☆'}</button>
    <div class="cat">${esc(cat)}</div>
    <h4>${esc(item.title)}</h4>${body}</li>`;
}

function renderList() {
  const items = SHORTCUTS.filter(matches);
  $('#list').innerHTML = items.map(cardHTML).join('');
  $('#empty').hidden = items.length > 0;
}

function initCheat() {
  renderCats();
  renderPlatform();
  renderList();
  $('#q').addEventListener('input', (e) => {
    ui.q = e.target.value.trim();
    renderList();
  });
  $('#cats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    ui.cat = b.dataset.cat;
    renderCats();
    renderList();
  });
  $('#platform-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    store.updateSettings({ platform: b.dataset.p });
    renderPlatform();
    renderList();
  });
  $('#list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    store.toggleFavorite(b.dataset.fav);
    renderCats();
    renderList();
  });
}

// ---------------- 記録 ----------------

const hintShown = new Map();
let lastHintAt = 0;

function maybeHint(ev) {
  if (!store.state().settings.showHints) return;
  const id = (TIPS_FOR_EVENT[ev.type] || [])[0];
  const sc = id && findShortcut(id);
  if (!sc) return;
  const now = Date.now();
  if (now - lastHintAt < 20000) return;
  if (now - (hintShown.get(id) || 0) < 5 * 60000) return;
  lastHintAt = now;
  hintShown.set(id, now);
  const keys = platform() === 'mac' ? sc.mac : sc.win;
  const el = $('#hint');
  el.innerHTML = `💡 <b>${esc(sc.title)}</b><div class="keys" style="margin-top:4px">${keys && keys !== '—' ? renderKeys(keys) : esc(sc.how || '')}</div>`;
  el.hidden = false;
}

function liveItem(ev) {
  return `<li><time>${hhmm(ev.t)}</time><span>${esc(describe(ev))}</span></li>`;
}

function renderLive() {
  const evs = current ? current.events.slice(-30).reverse() : [];
  $('#live').innerHTML = evs.length ? evs.map(liveItem).join('') : '<li class="muted">まだ操作はありません</li>';
}

function renderRecState() {
  const btn = $('#rec-btn');
  const running = !!current;
  btn.textContent = running ? '■ 記録を止める' : '● 記録を始める';
  btn.classList.toggle('stop', running);
  $('#rec-badge').hidden = !running;
  if (running) {
    const min = Math.floor((Date.now() - current.startedAt) / 60000);
    $('#rec-status').textContent = `${hhmm(current.startedAt)} から記録中（${min}分・${current.events.length}件）`;
  } else {
    $('#rec-status').textContent = '記録ボタンを押すと、Excel で行った操作を書き留めます。';
  }
}

function onRecordedEvent(ev) {
  if (!current || Date.now() < suppressUntil) return;
  store.addEvent(current, ev);
  const live = $('#live');
  if (current.events.length === 1) live.innerHTML = '';
  live.insertAdjacentHTML('afterbegin', liveItem(ev));
  while (live.children.length > 30) live.lastElementChild.remove();
  maybeHint(ev);
  renderRecState();
}

async function toggleRecording() {
  const btn = $('#rec-btn');
  btn.disabled = true;
  try {
    if (current) {
      await recorder.stop();
      store.endSession(current);
      const done = current;
      current = null;
      renderRecState();
      toast(`記録を止めました（${done.events.length}件）。「議事録」タブで見られます`, 3500);
    } else {
      current = store.newSession();
      renderLive();
      const info = await recorder.start();
      current.workbook = info?.workbook || '';
      store.save();
      if (recorder.unsupported.length) {
        toast('この Excel では記録できない操作があります：' + [...new Set(recorder.unsupported)].join('、'), 5000);
      }
      renderRecState();
    }
  } catch (e) {
    console.error(e);
    toast('記録を始められませんでした。Excel を最新にしてお試しください。', 4000);
    if (current && !current.events.length) store.deleteSession(current.id);
    current = null;
    renderRecState();
  } finally {
    btn.disabled = false;
  }
}

function initRecord() {
  if (!inExcel) {
    $('#not-excel').hidden = false;
    $('#rec-area').hidden = true;
  }
  recorder = inExcel ? new Recorder({ onEvent: onRecordedEvent, getSettings: () => store.state().settings }) : null;
  $('#rec-btn').addEventListener('click', toggleRecording);
  $('#demo-btn').addEventListener('click', () => {
    demo = demoSession();
    showTab('minutes');
  });
  renderRecState();
  renderLive();
  setInterval(() => current && renderRecState(), 30000);
}

// ---------------- 議事録 ----------------

function allSessions() {
  const list = [...store.state().sessions].reverse();
  return demo ? [demo, ...list] : list;
}

function sessionLabel(s) {
  const d = new Date(s.startedAt);
  const prefix = s.id === 'demo' ? '【サンプル】' : s === current ? '【記録中】' : '';
  return `${prefix}${d.getMonth() + 1}/${d.getDate()} ${hhmm(s.startedAt)}〜（${s.events.length}件）${s.workbook ? ' ' + s.workbook : ''}`;
}

function selectedSession() {
  const id = $('#session-select').value;
  return allSessions().find((s) => s.id === id);
}

function renderMinutesTab() {
  const sel = $('#session-select');
  const prev = sel.value;
  const sessions = allSessions();
  sel.innerHTML = sessions.length
    ? sessions.map((s) => `<option value="${s.id}">${esc(sessionLabel(s))}</option>`).join('')
    : '<option value="">（記録がありません）</option>';
  if (sessions.some((s) => s.id === prev)) sel.value = prev;
  renderPreview();
}

function renderPreview() {
  const s = selectedSession();
  $('#memo').value = s ? s.memo || '' : '';
  $('#memo').disabled = !s;
  ['#copy-btn', '#download-btn', '#delete-session-btn'].forEach((q) => ($(q).disabled = !s));
  $('#to-sheet-btn').disabled = !s || !inExcel;
  $('#to-sheet-btn').hidden = !inExcel;
  $('#preview').textContent = s ? buildMinutes(s, { platform: platform() }) : 'まだ記録がありません。「記録」タブで記録を始めてください。';
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

function fileStamp(t) {
  const d = new Date(t);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

async function writeToSheet(s, text) {
  suppressUntil = Date.now() + 4000;
  await Excel.run(async (ctx) => {
    const name = ('操作記録_' + fileStamp(s.startedAt).slice(4)).slice(0, 31);
    const sheets = ctx.workbook.worksheets;
    const existing = sheets.getItemOrNullObject(name);
    await ctx.sync();
    const sheet = existing.isNullObject ? sheets.add(name) : sheets.add(name + '_' + Date.now().toString(36).slice(-3));
    const rows = text.split('\n').map((l) => [l.replace(/^=/, "'=")]);
    const range = sheet.getRange('A1').getResizedRange(rows.length - 1, 0);
    range.numberFormat = rows.map(() => ['@']);
    range.values = rows;
    sheet.getRange('A1').format.font.bold = true;
    sheet.getRange('A1').format.font.size = 14;
    sheet.activate();
    await ctx.sync();
  });
}

function initMinutes() {
  $('#session-select').addEventListener('change', renderPreview);
  let memoTimer;
  $('#memo').addEventListener('input', (e) => {
    const s = selectedSession();
    if (!s) return;
    s.memo = e.target.value;
    $('#preview').textContent = buildMinutes(s, { platform: platform() });
    clearTimeout(memoTimer);
    memoTimer = setTimeout(() => s.id !== 'demo' && store.save(), 600);
  });
  $('#copy-btn').addEventListener('click', async () => {
    const s = selectedSession();
    if (!s) return;
    toast((await copyText(buildMinutes(s, { platform: platform() }))) ? 'コピーしました。メモ帳やWordに貼り付けられます' : 'コピーできませんでした');
  });
  $('#download-btn').addEventListener('click', () => {
    const s = selectedSession();
    if (!s) return;
    const blob = new Blob([buildMinutes(s, { platform: platform() })], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `excel-record-${fileStamp(s.startedAt)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    if (inExcel) toast('保存されない場合は「コピー」を使ってください', 3500);
  });
  $('#to-sheet-btn').addEventListener('click', async () => {
    const s = selectedSession();
    if (!s) return;
    try {
      await writeToSheet(s, buildMinutes(s, { platform: platform() }));
      toast('新しいシートに書き出しました');
    } catch (e) {
      console.error(e);
      toast('書き出しに失敗しました');
    }
  });
  confirmButton($('#delete-session-btn'), () => {
    const s = selectedSession();
    if (!s) return;
    if (s.id === 'demo') demo = null;
    else if (s === current) return toast('記録中のものは、止めてから削除してください');
    else store.deleteSession(s.id);
    renderMinutesTab();
    toast('削除しました');
  });
}

// ---------------- 設定 ----------------

function initSettings() {
  const st = store.state().settings;
  const bind = (sel, key) => {
    const el = $(sel);
    el.checked = !!st[key];
    el.addEventListener('change', () => store.updateSettings({ [key]: el.checked }));
  };
  bind('#set-formulas', 'recordFormulas');
  bind('#set-values', 'recordValues');
  bind('#set-selection', 'recordSelection');
  bind('#set-hints', 'showHints');
  const ret = $('#set-retention');
  ret.value = String(st.retentionDays);
  ret.addEventListener('change', () => {
    store.updateSettings({ retentionDays: Number(ret.value) });
    toast(ret.value === '0' ? '記録はアドインを閉じると消えます' : `記録は${ret.value}日で自動的に消えます`);
  });
  confirmButton($('#delete-all-btn'), () => {
    if (current) return toast('記録中は削除できません。先に記録を止めてください');
    store.deleteAll();
    demo = null;
    location.reload();
  });
  $('#version').textContent = VERSION;
}

// ---------------- 起動 ----------------

function finishOpenSessions() {
  // Excel を閉じて記録が途中で終わったものに終了時刻を付ける
  let changed = false;
  store.state().sessions.forEach((s) => {
    if (!s.endedAt) {
      s.endedAt = s.events.length ? s.events[s.events.length - 1].t : s.startedAt;
      changed = true;
    }
  });
  if (changed) store.save();
}

async function boot() {
  try {
    if (window.Office) {
      const info = await Promise.race([Office.onReady(), new Promise((r) => setTimeout(() => r(null), 4000))]);
      inExcel = !!(info && info.host === Office.HostType.Excel);
      if (inExcel) officePlatform = Office.context.diagnostics?.platform || '';
    }
  } catch {
    inExcel = false;
  }
  store.load();
  finishOpenSessions();

  document.querySelector('.tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) showTab(b.dataset.tab);
  });
  initCheat();
  initRecord();
  initMinutes();
  initSettings();
  if (new URLSearchParams(location.search).has('demo')) {
    demo = demoSession();
    showTab('minutes');
  }
}

boot();
