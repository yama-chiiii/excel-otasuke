// Excel の外（普通のブラウザ）で開いたときに議事録の見た目を試すためのサンプル
export function demoSession() {
  const base = new Date();
  base.setHours(10, 0, 0, 0);
  const t = (min, sec = 0) => base.getTime() + min * 60000 + sec * 1000;
  const S = '売上';
  return {
    id: 'demo',
    startedAt: t(0),
    endedAt: t(24),
    workbook: 'サンプル.xlsx',
    memo: '月別の売上表を作る練習',
    events: [
      { t: t(1), type: 'edit', sheet: S, address: 'A1' },
      { t: t(1, 10), type: 'edit', sheet: S, address: 'B1' },
      { t: t(1, 20), type: 'edit', sheet: S, address: 'C1' },
      { t: t(3), type: 'bulk', sheet: S, address: 'A2:C13', cells: 36 },
      { t: t(5), type: 'insertRow', sheet: S, address: '5:5' },
      { t: t(6), type: 'edit', sheet: S, address: 'A5' },
      { t: t(8), type: 'formula', sheet: S, address: 'D2', formula: '=B2*C2', functions: [] },
      { t: t(8, 30), type: 'bulk', sheet: S, address: 'D3:D14', cells: 12 },
      { t: t(10), type: 'formula', sheet: S, address: 'D15', formula: '=SUM(D2:D14)', functions: ['SUM'] },
      { t: t(12), type: 'format', sheet: S, address: 'A1:D1' },
      { t: t(12, 20), type: 'format', sheet: S, address: 'D2:D15' },
      { t: t(14), type: 'sort', sheet: S, address: 'A1:D14' },
      { t: t(16), type: 'filter', sheet: S },
      { t: t(18), type: 'sheetAdd', sheet: 'Sheet2' },
      { t: t(18, 30), type: 'sheetRename', sheet: '集計', before: 'Sheet2' },
      { t: t(20), type: 'formula', sheet: '集計', address: 'B2', formula: '=VLOOKUP(A2,売上!A:D,4,FALSE)', functions: ['VLOOKUP'] },
      { t: t(23), type: 'clear', sheet: '集計', address: 'C2:C5' },
    ],
  };
}
