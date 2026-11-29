import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMinutes, group, describeRowCol, describe } from '../src/minutes.js';
import { extractFunctions } from '../src/recorder.js';
import { SHORTCUTS, TIPS_FOR_EVENT, CATEGORIES } from '../src/shortcuts.js';
import { demoSession } from '../src/demo.js';

test('行・列のアドレスを日本語にする', () => {
  assert.equal(describeRowCol('3:3'), '3行目');
  assert.equal(describeRowCol('3:5'), '3〜5行目');
  assert.equal(describeRowCol('C:C'), 'C列');
  assert.equal(describeRowCol('$B:$D'), 'B〜D列');
  assert.equal(describeRowCol('B2:B4'), 'B2:B4');
});

test('数式から関数名を取り出す', () => {
  assert.deepEqual(extractFunctions('=IFERROR(VLOOKUP(A2,名簿!A:C,3,FALSE),"SUM(")'), ['IFERROR', 'VLOOKUP']);
  assert.deepEqual(extractFunctions('=_xlfn.XLOOKUP(A1,B:B,C:C)'), ['XLOOKUP']);
  assert.deepEqual(extractFunctions('=A1+B1'), []);
});

test('短い間隔で続いた同じ操作はまとめる', () => {
  const t0 = 1_700_000_000_000;
  const evs = [
    { t: t0, type: 'edit', sheet: 'S', address: 'A1' },
    { t: t0 + 5000, type: 'edit', sheet: 'S', address: 'A2' },
    { t: t0 + 10000, type: 'insertRow', sheet: 'S', address: '3:3' },
    { t: t0 + 11000, type: 'insertRow', sheet: 'S', address: '4:4' }, // 挿入はまとめない
    { t: t0 + 500000, type: 'edit', sheet: 'S', address: 'A3' }, // 間が空いたら別
  ];
  assert.deepEqual(group(evs).map((g) => g.items.length), [2, 1, 1, 1]);
});

test('値の記録がないときは値を出さない', () => {
  assert.equal(describe({ type: 'edit', sheet: 'S', address: 'A1' }), '「S」の A1 に入力しました');
  assert.match(describe({ type: 'edit', sheet: 'S', address: 'A1', before: '1', after: '2' }), /「1」→「2」/);
});

test('サンプルから議事録を作れる', () => {
  const md = buildMinutes(demoSession(), { platform: 'win' });
  assert.match(md, /^# Excel 操作の記録/);
  assert.match(md, /5行目 を挿入しました/);
  assert.match(md, /VLOOKUP: 表から探して値を持ってくる/);
  assert.match(md, /行・列を挿入する: Ctrl\+Shift\+＋/);
  assert.match(md, /シート名を「Sheet2」から「集計」に変更しました/);
});

test('早見表データの整合性', () => {
  const ids = new Set();
  const cats = new Set(CATEGORIES.map((c) => c.id));
  for (const s of SHORTCUTS) {
    assert.ok(!ids.has(s.id), '重複ID: ' + s.id);
    ids.add(s.id);
    assert.ok(cats.has(s.cat), '不明なカテゴリ: ' + s.id);
    if (s.cat === 'func') assert.ok(s.fn && s.syntax, '関数データ不足: ' + s.id);
    else assert.ok(s.win && s.mac, 'キー不足: ' + s.id);
  }
  for (const list of Object.values(TIPS_FOR_EVENT)) for (const id of list) assert.ok(ids.has(id), '存在しないヒント: ' + id);
});
