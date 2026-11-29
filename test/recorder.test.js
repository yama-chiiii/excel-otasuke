// Excel を模したオブジェクトで Recorder の変換ロジックを確かめる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Recorder } from '../src/recorder.js';

function mockExcel(cells) {
  // cells: { 'B2:B3': { formulas: [[...]], values: [[...]] } }
  const handlers = {};
  const makeEvent = (name) => ({ add: (fn) => ((handlers[name] = fn), { context: {}, remove() {} }) });
  const sheets = {
    items: [{ id: 'w1', name: '売上' }],
    load() {},
    getItem: () => ({
      name: '新シート',
      load() {},
      getRange: (addr) => {
        const c = cells[addr];
        return { rowCount: c.formulas.length, columnCount: c.formulas[0].length, formulas: c.formulas, values: c.values, load() {} };
      },
    }),
  };
  for (const n of ['onChanged', 'onFormatChanged', 'onSelectionChanged', 'onAdded', 'onDeleted', 'onActivated', 'onRowSorted', 'onColumnSorted', 'onNameChanged'])
    sheets[n] = makeEvent(n); // onFiltered は「非対応」として扱わせる
  const ctx = { workbook: { worksheets: sheets, name: 'test.xlsx', load() {} }, sync: async () => {} };
  globalThis.Excel = { run: async (a, b) => (b || a)(ctx) };
  globalThis.Office = { context: { requirements: { isSetSupported: () => true } } };
  return handlers;
}

test('Recorder がイベントを操作ログに変換する', async () => {
  const h = mockExcel({
    A1: { formulas: [['hello']], values: [['hello']] },
    D2: { formulas: [['=SUM(B2:C2)']], values: [[10]] },
    'B2:B3': { formulas: [['x'], ['y']], values: [['x'], ['y']] },
    C5: { formulas: [['']], values: [['']] },
  });
  const out = [];
  const settings = { recordFormulas: true, recordValues: false, recordSelection: false };
  const r = new Recorder({ onEvent: (e) => out.push(e), getSettings: () => settings });
  const info = await r.start();
  assert.equal(info.workbook, 'test.xlsx');
  assert.deepEqual(r.unsupported, ['フィルター']);

  await h.onChanged({ changeType: 'RangeEdited', worksheetId: 'w1', address: 'A1', details: { valueBefore: '', valueAfter: 'hello' } });
  await h.onChanged({ changeType: 'RangeEdited', worksheetId: 'w1', address: 'D2' });
  await h.onChanged({ changeType: 'RangeEdited', worksheetId: 'w1', address: 'B2:B3' });
  await h.onChanged({ changeType: 'RangeEdited', worksheetId: 'w1', address: 'C5' });
  await h.onChanged({ changeType: 'RowInserted', worksheetId: 'w1', address: '4:4' });
  await h.onChanged({ changeType: 'RangeEdited', worksheetId: 'w1', address: 'A1', source: 'Remote' }); // 他人の操作
  await h.onFormatChanged({ worksheetId: 'w1', address: 'C5' }); // 直前の入力に伴う自動書式 → 無視
  await h.onSelectionChanged({ worksheetId: 'w1', address: 'A1' }); // 設定オフ → 無視
  await h.onAdded({ worksheetId: 'w2' });
  await h.onNameChanged({ worksheetId: 'w2', nameBefore: '新シート', nameAfter: '集計' });

  assert.deepEqual(
    out.map((e) => e.type),
    ['edit', 'formula', 'bulk', 'clear', 'insertRow', 'sheetAdd', 'sheetRename'],
  );
  assert.equal(out[0].after, undefined, '値は記録しない設定');
  assert.equal(out[1].formula, '=SUM(B2:C2)');
  assert.deepEqual(out[1].functions, ['SUM']);
  assert.equal(out[2].cells, 2);
  assert.equal(out[6].sheet, '集計');

  settings.recordValues = true;
  await h.onChanged({ changeType: 'RangeEdited', worksheetId: 'w1', address: 'A1', details: { valueBefore: '', valueAfter: 'hello' } });
  assert.equal(out.at(-1).after, 'hello');

  await r.stop();
  assert.equal(r.running, false);
});
