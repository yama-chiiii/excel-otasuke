/* global Excel, Office */
// Excel の操作をイベントで受け取って、操作ログ（1件ずつのオブジェクト）に変換する。
// 取れるのは「操作の結果」（どのセルが変わったか等）で、押したキーやボタンは取れない。

const CHANGE_TYPE_MAP = {
  RowInserted: 'insertRow',
  RowDeleted: 'deleteRow',
  ColumnInserted: 'insertCol',
  ColumnDeleted: 'deleteCol',
  CellInserted: 'insertCell',
  CellDeleted: 'deleteCell',
};

const INSPECT_LIMIT = 400; // これより大きい範囲は中身を読みにいかない

export function extractFunctions(formula) {
  if (!formula) return [];
  // 文字列リテラルを除いてから「名前(」を探す
  const stripped = String(formula).replace(/"[^"]*"/g, '""');
  const names = stripped.match(/_?[A-Z][A-Z0-9._]*(?=\()/gi) || [];
  return [...new Set(names.map((n) => n.toUpperCase().replace(/^_XLFN\.(_XLWS\.)?|^_XLWS\./, '')))];
}

function supported(version) {
  try {
    return Office.context.requirements.isSetSupported('ExcelApi', version);
  } catch {
    return false;
  }
}

export class Recorder {
  constructor({ onEvent, getSettings }) {
    this.onEvent = onEvent;
    this.getSettings = getSettings;
    this.handlers = [];
    this.sheetNames = new Map();
    this.unsupported = [];
    this.lastEditAt = 0;
    this.lastEditAddr = '';
    this.running = false;
  }

  async start() {
    if (this.running) return;
    this.unsupported = [];
    const info = {};
    await Excel.run(async (ctx) => {
      const wb = ctx.workbook;
      const sheets = wb.worksheets;
      sheets.load('items/id,items/name');
      if (supported('1.7')) wb.load('name');
      await ctx.sync();
      sheets.items.forEach((s) => this.sheetNames.set(s.id, s.name));
      try {
        info.workbook = wb.name;
      } catch {
        info.workbook = '';
      }

      const add = async (target, eventName, fn, label) => {
        if (!target[eventName]) {
          this.unsupported.push(label);
          return;
        }
        try {
          const h = target[eventName].add((args) => this.safe(fn, args));
          await ctx.sync();
          this.handlers.push(h);
        } catch {
          this.unsupported.push(label);
        }
      };

      await add(sheets, 'onChanged', this.handleChanged, 'セルの変更');
      await add(sheets, 'onFormatChanged', this.handleFormat, '書式の変更');
      await add(sheets, 'onSelectionChanged', this.handleSelection, '選択の移動');
      await add(sheets, 'onAdded', this.handleAdded, 'シートの追加');
      await add(sheets, 'onDeleted', this.handleDeleted, 'シートの削除');
      await add(sheets, 'onActivated', this.handleActivated, 'シートの切り替え');
      await add(sheets, 'onRowSorted', this.handleSorted, '並べ替え');
      await add(sheets, 'onColumnSorted', this.handleSorted, '並べ替え（列）');
      await add(sheets, 'onFiltered', this.handleFiltered, 'フィルター');
      await add(sheets, 'onNameChanged', this.handleRenamed, 'シート名の変更');
    });
    this.running = true;
    return info;
  }

  async stop() {
    if (!this.handlers.length) {
      this.running = false;
      return;
    }
    const handlers = this.handlers;
    this.handlers = [];
    try {
      await Excel.run(handlers[0].context, async (ctx) => {
        handlers.forEach((h) => h.remove());
        await ctx.sync();
      });
    } catch {
      /* Excel側で既に解除されていることがある */
    }
    this.running = false;
  }

  async safe(fn, args) {
    try {
      if (args && args.source === 'Remote') return; // 共同編集中の他の人の操作は記録しない
      await fn.call(this, args);
    } catch (e) {
      console.warn('記録に失敗:', e);
    }
  }

  emit(ev) {
    this.onEvent({ t: Date.now(), ...ev });
  }

  sheet(id) {
    return this.sheetNames.get(id) || '';
  }

  async handleChanged(args) {
    const mapped = CHANGE_TYPE_MAP[args.changeType];
    const sheet = this.sheet(args.worksheetId);
    if (mapped) {
      this.emit({ type: mapped, sheet, address: args.address });
      return;
    }
    if (args.changeType !== 'RangeEdited') {
      this.emit({ type: 'other', sheet, address: args.address });
      return;
    }

    const settings = this.getSettings();
    const ev = { type: 'edit', sheet, address: args.address, cells: 1 };
    const d = args.details;

    await Excel.run(async (ctx) => {
      const range = ctx.workbook.worksheets.getItem(args.worksheetId).getRange(args.address);
      range.load('rowCount,columnCount');
      await ctx.sync();
      ev.cells = range.rowCount * range.columnCount;
      if (ev.cells > INSPECT_LIMIT) return;
      range.load('formulas,values');
      await ctx.sync();
      const formulas = range.formulas.flat();
      const values = range.values.flat();
      const firstFormula = formulas.find((f) => typeof f === 'string' && f.startsWith('='));
      if (firstFormula) {
        ev.type = 'formula';
        ev.functions = extractFunctions(formulas.filter((f) => typeof f === 'string' && f.startsWith('=')).join(' '));
        if (settings.recordFormulas) ev.formula = firstFormula;
      } else if (values.every((v) => v === '' || v === null)) {
        ev.type = 'clear';
      }
      if (ev.type === 'edit' && ev.cells > 1) ev.type = 'bulk';
    });

    if (settings.recordValues && d && ev.cells === 1) {
      if (d.valueBefore !== undefined) ev.before = String(d.valueBefore ?? '');
      if (d.valueAfter !== undefined) ev.after = String(d.valueAfter ?? '');
    }
    this.lastEditAt = Date.now();
    this.lastEditAddr = sheet + '!' + args.address;
    this.emit(ev);
  }

  async handleFormat(args) {
    const sheet = this.sheet(args.worksheetId);
    // 入力直後に Excel が自動で書式（日付など）を付けたときの重複を除く
    if (Date.now() - this.lastEditAt < 1500 && this.lastEditAddr === sheet + '!' + args.address) return;
    this.emit({ type: 'format', sheet, address: args.address });
  }

  async handleSelection(args) {
    if (!this.getSettings().recordSelection) return;
    this.emit({ type: 'select', sheet: this.sheet(args.worksheetId), address: args.address });
  }

  async handleAdded(args) {
    let name = '';
    await Excel.run(async (ctx) => {
      const s = ctx.workbook.worksheets.getItem(args.worksheetId);
      s.load('name');
      await ctx.sync();
      name = s.name;
    });
    this.sheetNames.set(args.worksheetId, name);
    this.emit({ type: 'sheetAdd', sheet: name });
  }

  async handleDeleted(args) {
    this.emit({ type: 'sheetDelete', sheet: this.sheet(args.worksheetId) });
    this.sheetNames.delete(args.worksheetId);
  }

  async handleActivated(args) {
    if (!this.sheetNames.has(args.worksheetId)) return; // 追加直後は onAdded 側で扱う
    this.emit({ type: 'sheetActivate', sheet: this.sheet(args.worksheetId) });
  }

  async handleSorted(args) {
    this.emit({ type: 'sort', sheet: this.sheet(args.worksheetId), address: args.address });
  }

  async handleFiltered(args) {
    this.emit({ type: 'filter', sheet: this.sheet(args.worksheetId) });
  }

  async handleRenamed(args) {
    this.sheetNames.set(args.worksheetId, args.nameAfter);
    this.emit({ type: 'sheetRename', sheet: args.nameAfter, before: args.nameBefore });
  }
}
