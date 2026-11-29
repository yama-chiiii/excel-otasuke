// 操作ログ → 議事録（Markdown テキスト）
import { TIPS_FOR_EVENT, findShortcut, findFunction } from './shortcuts.js';

const MERGE_GAP_MS = 90 * 1000;
const MERGEABLE = new Set(['edit', 'bulk', 'clear', 'format', 'select', 'formula', 'sheetActivate', 'filter']);

const pad = (n) => String(n).padStart(2, '0');
export const hhmm = (t) => {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const ymd = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
};

const sheetLabel = (s) => (s ? `「${s}」の ` : '');

// "3:3" → "3行目", "3:5" → "3〜5行目", "C:C" → "C列", "B2:B4" はそのまま
export function describeRowCol(address = '') {
  const a = address.replace(/\$/g, '');
  let m = a.match(/^(\d+):(\d+)$/);
  if (m) return m[1] === m[2] ? `${m[1]}行目` : `${m[1]}〜${m[2]}行目`;
  m = a.match(/^([A-Z]+):([A-Z]+)$/i);
  if (m) return m[1] === m[2] ? `${m[1]}列` : `${m[1]}〜${m[2]}列`;
  return a;
}

function addrList(addrs) {
  const uniq = [...new Set(addrs.filter(Boolean))];
  if (uniq.length <= 3) return uniq.join('、');
  return `${uniq.slice(0, 2).join('、')} ほか${uniq.length - 2}か所`;
}

export function describe(ev) {
  const s = sheetLabel(ev.sheet);
  const a = ev.address || '';
  switch (ev.type) {
    case 'edit': {
      let v = '';
      if (ev.after !== undefined) {
        v = ev.before ? `（「${ev.before}」→「${ev.after}」）` : `（「${ev.after}」）`;
      }
      return `${s}${a} に入力しました${v}`;
    }
    case 'formula':
      return ev.formula
        ? `${s}${a} に数式 \`${ev.formula}\` を入力しました`
        : `${s}${a} に数式${ev.functions?.length ? `（${ev.functions.join(', ')}）` : ''}を入力しました`;
    case 'bulk':
      return `${s}${a}（${ev.cells}セル）をまとめて変更しました（貼り付け・オートフィルなど）`;
    case 'clear':
      return `${s}${a} の中身を消しました`;
    case 'insertRow':
    case 'insertCol':
      return `${s}${describeRowCol(a)} を挿入しました`;
    case 'deleteRow':
    case 'deleteCol':
      return `${s}${describeRowCol(a)} を削除しました`;
    case 'insertCell':
      return `${s}${a} にセルを挿入しました`;
    case 'deleteCell':
      return `${s}${a} のセルを削除しました`;
    case 'format':
      return `${s}${a} の書式（見た目）を変更しました`;
    case 'sort':
      return `${s}${a} を並べ替えました`;
    case 'filter':
      return `${s}フィルターで絞り込み・解除をしました`;
    case 'select':
      return `${s}${a} を選択しました`;
    case 'sheetAdd':
      return `シート「${ev.sheet}」を追加しました`;
    case 'sheetDelete':
      return `シート「${ev.sheet}」を削除しました`;
    case 'sheetActivate':
      return `シート「${ev.sheet}」に切り替えました`;
    case 'sheetRename':
      return `シート名を「${ev.before}」から「${ev.sheet}」に変更しました`;
    default:
      return `${s}${a} を変更しました`;
  }
}

// 同じ種類・同じシートの操作が短い間隔で続いたら1行にまとめる
export function group(events) {
  const groups = [];
  for (const ev of events) {
    const last = groups[groups.length - 1];
    if (
      last &&
      MERGEABLE.has(ev.type) &&
      last.type === ev.type &&
      last.sheet === ev.sheet &&
      ev.t - last.end <= MERGE_GAP_MS
    ) {
      last.items.push(ev);
      last.end = ev.t;
    } else {
      groups.push({ type: ev.type, sheet: ev.sheet, start: ev.t, end: ev.t, items: [ev] });
    }
  }
  return groups;
}

function describeGroup(g) {
  if (g.items.length === 1) return describe(g.items[0]);
  const n = g.items.length;
  const addrs = addrList(g.items.map((e) => e.address));
  const s = sheetLabel(g.sheet);
  switch (g.type) {
    case 'edit':
      return `${s}${addrs} に入力しました（${n}回）`;
    case 'bulk': {
      const cells = g.items.reduce((sum, e) => sum + (e.cells || 0), 0);
      return `${s}${addrs} をまとめて変更しました（${n}回・計${cells}セル）`;
    }
    case 'formula': {
      const fns = [...new Set(g.items.flatMap((e) => e.functions || []))];
      const first = g.items.find((e) => e.formula)?.formula;
      const detail = first ? ` \`${first}\` など` : fns.length ? `（${fns.join(', ')}）` : '';
      return `${s}${addrs} に数式${detail}を入力しました（${n}回）`;
    }
    case 'clear':
      return `${s}${addrs} の中身を消しました（${n}回）`;
    case 'format':
      return `${s}${addrs} の書式（見た目）を変更しました（${n}回）`;
    case 'select':
      return `${s}${addrs} などを選択しました`;
    case 'sheetActivate':
      return `シート「${g.items[n - 1].sheet}」に切り替えました`;
    case 'filter':
      return `${s}フィルターで絞り込み・解除をしました（${n}回）`;
    default:
      return describe(g.items[0]) + `（${n}回）`;
  }
}

const SUMMARY_LABELS = [
  ['入力', ['edit']],
  ['まとめて変更（貼り付けなど）', ['bulk']],
  ['数式の入力', ['formula']],
  ['中身の削除', ['clear']],
  ['行・列・セルの挿入', ['insertRow', 'insertCol', 'insertCell']],
  ['行・列・セルの削除', ['deleteRow', 'deleteCol', 'deleteCell']],
  ['書式の変更', ['format']],
  ['並べ替え', ['sort']],
  ['フィルター', ['filter']],
  ['シートの追加・削除・名前変更', ['sheetAdd', 'sheetDelete', 'sheetRename']],
];

export function summarize(events) {
  const count = {};
  events.forEach((e) => (count[e.type] = (count[e.type] || 0) + 1));
  const rows = SUMMARY_LABELS.map(([label, types]) => [label, types.reduce((n, t) => n + (count[t] || 0), 0)]).filter(
    ([, n]) => n > 0,
  );
  const functions = [...new Set(events.flatMap((e) => e.functions || []))];
  const tipIds = [...new Set(Object.keys(count).flatMap((t) => TIPS_FOR_EVENT[t] || []))];
  return { rows, functions, tipIds, count };
}

function keysFor(sc, platform) {
  return platform === 'mac' ? sc.mac : sc.win;
}

export function buildMinutes(session, { platform = 'win' } = {}) {
  const ev = session.events || [];
  const lines = [];
  const start = session.startedAt;
  const end = session.endedAt || ev[ev.length - 1]?.t || start;
  const minutes = Math.max(0, Math.round((end - start) / 60000));

  lines.push('# Excel 操作の記録');
  lines.push('');
  lines.push(`- 日付: ${ymd(start)}`);
  lines.push(`- 時間: ${hhmm(start)} 〜 ${hhmm(end)}（約${minutes}分）`);
  if (session.workbook) lines.push(`- ファイル: ${session.workbook}`);
  lines.push(`- 記録した操作: ${ev.length}件`);
  lines.push('');

  if (session.memo && session.memo.trim()) {
    lines.push('## メモ');
    lines.push('');
    lines.push(session.memo.trim());
    lines.push('');
  }

  lines.push('## やったこと（時系列）');
  lines.push('');
  if (!ev.length) {
    lines.push('（記録された操作はありません）');
  } else {
    for (const g of group(ev)) lines.push(`- ${hhmm(g.start)} ${describeGroup(g)}`);
  }
  lines.push('');

  const sum = summarize(ev);
  if (sum.rows.length) {
    lines.push('## まとめ');
    lines.push('');
    sum.rows.forEach(([label, n]) => lines.push(`- ${label}: ${n}回`));
    lines.push('');
  }

  if (sum.functions.length) {
    lines.push('## 使った関数');
    lines.push('');
    sum.functions.forEach((name) => {
      const f = findFunction(name);
      lines.push(f ? `- ${name}: ${f.title}（書き方 \`${f.syntax}\`）` : `- ${name}`);
    });
    lines.push('');
  }

  const tips = sum.tipIds.map(findShortcut).filter(Boolean);
  if (tips.length) {
    lines.push('## 次に使えそうなショートカット');
    lines.push('');
    tips.forEach((t) => {
      const k = keysFor(t, platform);
      lines.push(`- ${t.title}: ${k && k !== '—' ? k : t.how || ''}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}
