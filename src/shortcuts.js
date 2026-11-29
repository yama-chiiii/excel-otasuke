// 早見表データ
// キー表記: "+" は同時押し、" → " は順番に押す、" / " は別のやり方。
// キーとしての「＋」は全角で書く。

export const CATEGORIES = [
  { id: 'basic', label: '基本' },
  { id: 'move', label: '移動・選択' },
  { id: 'edit', label: '入力・編集' },
  { id: 'rowcol', label: '行と列' },
  { id: 'format', label: '見た目（書式）' },
  { id: 'data', label: '並べ替え・フィルター' },
  { id: 'formula', label: '数式' },
  { id: 'func', label: 'よく使う関数' },
  { id: 'sheet', label: 'シート・ファイル・印刷' },
];

export const SHORTCUTS = [
  // ---- 基本 ----
  { id: 'undo', cat: 'basic', title: '元に戻す（やり直し前に戻る）', win: 'Ctrl+Z', mac: 'Cmd+Z', note: '間違えたらまずこれ。何回でも戻れます。', kw: 'もどす 取り消し アンドゥ 間違えた' },
  { id: 'redo', cat: 'basic', title: '戻しすぎたのをやり直す', win: 'Ctrl+Y', mac: 'Cmd+Y', kw: 'やりなおし リドゥ' },
  { id: 'copy', cat: 'basic', title: 'コピー', win: 'Ctrl+C', mac: 'Cmd+C', kw: 'こぴー 複製' },
  { id: 'cut', cat: 'basic', title: '切り取り（移動したいとき）', win: 'Ctrl+X', mac: 'Cmd+X', kw: 'きりとり 移動' },
  { id: 'paste', cat: 'basic', title: '貼り付け', win: 'Ctrl+V', mac: 'Cmd+V', kw: 'はりつけ ペースト' },
  { id: 'paste-values', cat: 'basic', title: '値だけ貼り付け（数式や色を持ってこない）', win: 'Ctrl+Alt+V → V → Enter', mac: 'Ctrl+Cmd+V → 「値」を選ぶ', how: 'ホーム → 貼り付け ▼ → 値', note: '新しいMicrosoft 365では Ctrl+Shift+V でもできます。', kw: '値貼り付け 形式を選択して貼り付け 数式を消す' },
  { id: 'save', cat: 'basic', title: '上書き保存', win: 'Ctrl+S', mac: 'Cmd+S', kw: 'ほぞん セーブ' },
  { id: 'find', cat: 'basic', title: '文字を探す（検索）', win: 'Ctrl+F', mac: 'Cmd+F', kw: 'さがす 検索 けんさく' },
  { id: 'replace', cat: 'basic', title: '文字をまとめて置き換える（置換）', win: 'Ctrl+H', mac: 'Ctrl+H', kw: '置換 ちかん 置き換え 一括変更' },
  { id: 'cancel', cat: 'basic', title: '入力中の内容をやめる', win: 'Esc', mac: 'Esc', kw: 'キャンセル やめる 取り消し' },

  // ---- 移動・選択 ----
  { id: 'enter-tab', cat: 'move', title: '入力して下へ / 右へ進む', win: 'Enter / Tab', mac: 'Return / Tab', note: '右へ Tab で進んで Enter を押すと、次の行の最初の列に戻ります。', kw: '次のセル 確定' },
  { id: 'jump-edge', cat: 'move', title: '表の端まで一気に移動', win: 'Ctrl+矢印', mac: 'Cmd+矢印', note: 'データが途切れるところで止まります。', kw: 'はし 最後 一番下 ジャンプ' },
  { id: 'select-edge', cat: 'move', title: '表の端まで一気に選択', win: 'Ctrl+Shift+矢印', mac: 'Cmd+Shift+矢印', kw: 'はしまで選択 範囲選択 一番下まで' },
  { id: 'select-shift', cat: 'move', title: '少しずつ範囲を広げて選択', win: 'Shift+矢印', mac: 'Shift+矢印', kw: '範囲選択 はんい' },
  { id: 'select-all', cat: 'move', title: '表全体を選択', win: 'Ctrl+A', mac: 'Cmd+A', note: '表の中で1回押すと表全体、もう1回押すとシート全体を選択します。', kw: '全選択 ぜんぶ すべて' },
  { id: 'go-a1', cat: 'move', title: 'A1セル（左上）に戻る', win: 'Ctrl+Home', mac: 'Ctrl+fn+←', kw: '先頭 最初 左上 ホーム' },
  { id: 'go-last', cat: 'move', title: '使っている最後のセルへ', win: 'Ctrl+End', mac: 'Ctrl+fn+→', kw: '最後 末尾' },
  { id: 'select-row', cat: 'move', title: '行全体を選択', win: 'Shift+Space', mac: 'Shift+Space', note: '日本語入力がオンだと効かないので、半角にしてから押します。', kw: '行選択 ぎょう' },
  { id: 'select-col', cat: 'move', title: '列全体を選択', win: 'Ctrl+Space', mac: 'Ctrl+Space', note: 'Macでは入力切替と重なることがあります。その場合は列の英字をクリック。', kw: '列選択 れつ' },
  { id: 'next-sheet', cat: 'move', title: '次のシート / 前のシートへ', win: 'Ctrl+PageDown / Ctrl+PageUp', mac: 'Option+→ / Option+←', kw: 'シート切り替え タブ' },

  // ---- 入力・編集 ----
  { id: 'edit-cell', cat: 'edit', title: 'セルの中身を直す（編集モード）', win: 'F2', mac: 'Ctrl+U', note: 'いきなり入力すると中身が上書きされます。一部だけ直したいときはこれ。', kw: '編集 修正 なおす' },
  { id: 'newline', cat: 'edit', title: 'セルの中で改行', win: 'Alt+Enter', mac: 'Option+Cmd+Return', kw: 'かいぎょう 折り返し 2行' },
  { id: 'fill-same', cat: 'edit', title: '選んだセル全部に同じ値を入れる', win: 'Ctrl+Enter', mac: 'Ctrl+Return', how: '範囲を選ぶ → 入力 → Ctrl+Enter', kw: '一括入力 まとめて入力 同じ値' },
  { id: 'fill-down', cat: 'edit', title: '上のセルをコピーして下に埋める', win: 'Ctrl+D', mac: 'Cmd+D', how: 'コピー元から下まで選ぶ → Ctrl+D', kw: 'フィルダウン 下にコピー 数式をコピー' },
  { id: 'fill-right', cat: 'edit', title: '左のセルをコピーして右に埋める', win: 'Ctrl+R', mac: 'Cmd+R', kw: '右にコピー' },
  { id: 'autofill', cat: 'edit', title: '連番・日付・数式を下に伸ばす（オートフィル）', win: 'セル右下の■をドラッグ / ダブルクリック', mac: 'セル右下の■をドラッグ / ダブルクリック', note: 'ダブルクリックすると、隣の列のデータがある所まで自動で伸びます。', kw: '連番 フィルハンドル 1 2 3 コピー' },
  { id: 'flash-fill', cat: 'edit', title: 'お手本どおりに残りを自動入力（フラッシュフィル）', win: 'Ctrl+E', mac: 'Ctrl+E', how: '1つ目だけ手で入力 → 次のセルで Ctrl+E', note: '姓と名を分ける、などに便利。', kw: '自動入力 分割 名前 分ける' },
  { id: 'today', cat: 'edit', title: '今日の日付を入れる', win: 'Ctrl+;', mac: 'Ctrl+;', kw: '日付 きょう 今日' },
  { id: 'now-time', cat: 'edit', title: '今の時刻を入れる', win: 'Ctrl+:', mac: 'Cmd+;', kw: '時刻 じこく 時間' },
  { id: 'clear', cat: 'edit', title: 'セルの中身を消す', win: 'Delete', mac: 'Delete', note: '書式（色など）は残ります。全部消すなら ホーム → クリア → すべてクリア。', kw: '削除 けす クリア' },
  { id: 'comment', cat: 'edit', title: 'メモ（コメント）を付ける', win: 'Shift+F2', mac: 'Shift+fn+F2', how: '校閲 → メモ / コメント', kw: 'コメント メモ 注釈' },
  { id: 'dropdown', cat: 'edit', title: 'プルダウン（選択肢）を作る', win: 'Alt → A → V → V', mac: '—', how: 'データ → データの入力規則 → 入力値の種類「リスト」', kw: 'ドロップダウン 選択肢 入力規則 リスト' },
  { id: 'hyperlink', cat: 'edit', title: 'リンクを付ける', win: 'Ctrl+K', mac: 'Cmd+K', kw: 'ハイパーリンク URL' },

  // ---- 行と列 ----
  { id: 'insert-row', cat: 'rowcol', title: '行・列を挿入する', win: 'Ctrl+Shift+＋', mac: 'Ctrl+I / Cmd+Shift+＋', how: '行番号を右クリック → 挿入', note: '先に行全体（Shift+Space）を選んでから押すと迷わず挿入できます。日本語キーボードでは「＋」は「;」のキーです。', kw: '行挿入 列挿入 ぎょう れつ そうにゅう 追加 ふやす 増やす' },
  { id: 'delete-row', cat: 'rowcol', title: '行・列を削除する', win: 'Ctrl+－', mac: 'Cmd+－', how: '行番号を右クリック → 削除', note: '先に行全体を選んでから押します。', kw: '行削除 列削除 ぎょう れつ さくじょ へらす 減らす' },
  { id: 'hide-row', cat: 'rowcol', title: '行を隠す / 列を隠す', win: 'Ctrl+9 / Ctrl+0', mac: 'Ctrl+9 / Ctrl+0', how: '行番号を右クリック → 非表示', kw: '非表示 隠す かくす' },
  { id: 'autofit', cat: 'rowcol', title: '列幅を文字に合わせる', win: '列の境目をダブルクリック / Alt → H → O → I', mac: '列の境目をダブルクリック', note: '「####」と表示されたら列幅が足りないサインです。', kw: '列幅 幅 自動調整 #### はば' },
  { id: 'freeze', cat: 'rowcol', title: '見出しを固定してスクロール', win: 'Alt → W → F → R（先頭行）', mac: '—', how: '表示 → ウィンドウ枠の固定 → 先頭行の固定', kw: 'ウィンドウ枠の固定 固定 見出し スクロール' },

  // ---- 書式 ----
  { id: 'format-cells', cat: 'format', title: 'セルの書式設定を開く', win: 'Ctrl+1', mac: 'Cmd+1', note: '表示形式・配置・罫線・色など、見た目の設定がだいたいここにあります。', kw: '書式設定 表示形式 しょしき' },
  { id: 'bold', cat: 'format', title: '太字', win: 'Ctrl+B', mac: 'Cmd+B', kw: 'ふとじ ボールド' },
  { id: 'italic', cat: 'format', title: '斜体', win: 'Ctrl+I', mac: 'Cmd+I', kw: 'しゃたい イタリック' },
  { id: 'underline', cat: 'format', title: '下線', win: 'Ctrl+U', mac: 'Cmd+U', kw: 'かせん アンダーライン' },
  { id: 'border', cat: 'format', title: '外枠の罫線を引く', win: 'Ctrl+Shift+&', mac: 'Cmd+Option+0', how: 'ホーム → 罫線 ▼', note: '日本語キーボードでは「&」は「6」のキーです。', kw: '罫線 けいせん 枠 線' },
  { id: 'percent', cat: 'format', title: 'パーセント表示にする', win: 'Ctrl+Shift+%', mac: 'Ctrl+Shift+%', kw: 'パーセント 割合 %' },
  { id: 'comma', cat: 'format', title: '3けたごとにカンマを付ける', win: 'Ctrl+Shift+!', mac: 'Ctrl+Shift+!', how: 'ホーム → 「,」（桁区切りスタイル）', kw: 'カンマ 桁区切り 1,000' },
  { id: 'format-painter', cat: 'format', title: '書式だけ別のセルにコピー', win: 'ホーム → 刷毛（はけ）ボタン', mac: 'ホーム → 刷毛（はけ）ボタン', note: 'ボタンをダブルクリックすると、何か所にも続けて塗れます（Escで終了）。', kw: '書式のコピー はけ ハケ 見た目をコピー' },
  { id: 'cond-format', cat: 'format', title: '条件で色を付ける（条件付き書式）', win: 'Alt → H → L', mac: '—', how: 'ホーム → 条件付き書式', kw: '条件付き書式 色分け 色をつける' },
  { id: 'wrap', cat: 'format', title: '長い文字をセル内で折り返す', win: 'Alt → H → W', mac: '—', how: 'ホーム → 折り返して全体を表示する', kw: '折り返し はみ出す' },

  // ---- データ ----
  { id: 'filter', cat: 'data', title: 'フィルターを付ける / 外す', win: 'Ctrl+Shift+L', mac: 'Cmd+Shift+F', how: 'データ → フィルター', note: '見出しの ▼ から絞り込みや並べ替えができます。', kw: 'ふぃるたー 絞り込み しぼりこみ 抽出' },
  { id: 'filter-open', cat: 'data', title: 'フィルターの ▼ を開く', win: 'Alt+↓', mac: 'Option+↓', kw: 'ドロップダウン 絞り込み' },
  { id: 'sort', cat: 'data', title: '並べ替える', win: 'Alt → A → S → S', mac: '—', how: 'データ → 並べ替え（条件を複数指定できます）', note: '表の一部だけ選んで並べ替えると行がバラバラになります。表の中のセルを1つ選んだ状態でやるのが安全です。', kw: 'ならべかえ ソート 昇順 降順 順番' },
  { id: 'table', cat: 'data', title: '表を「テーブル」にする', win: 'Ctrl+T', mac: 'Ctrl+T', note: 'しま模様・フィルター・数式の自動コピーが付きます。', kw: 'テーブル てーぶる 表' },
  { id: 'remove-dup', cat: 'data', title: '重複を削除する', win: 'Alt → A → M', mac: '—', how: 'データ → 重複の削除', kw: '重複 ダブり じゅうふく' },
  { id: 'chart', cat: 'data', title: 'グラフを作る', win: 'Alt+F1', mac: 'fn+Option+F1', how: '範囲を選ぶ → 挿入 → おすすめグラフ', kw: 'グラフ ぐらふ 図' },

  // ---- 数式 ----
  { id: 'autosum', cat: 'formula', title: '合計を一発で出す（オートSUM）', win: 'Alt+Shift+=', mac: 'Cmd+Shift+T', how: 'ホーム → Σ オートSUM', note: '日本語キーボードでは「=」は「－」のキーです（Alt+Shift+－）。', kw: '合計 ごうけい SUM サム たしざん' },
  { id: 'abs-ref', cat: 'formula', title: '$ を付けて参照を固定（絶対参照）', win: 'F4', mac: 'Cmd+T', how: '数式の中でセル番地にカーソルを置いて押す', note: '押すたびに $A$1 → A$1 → $A1 → A1 と変わります。数式をコピーしたら参照がずれる、というときに使います。', kw: '絶対参照 $ ドル 固定 ずれる' },
  { id: 'insert-func', cat: 'formula', title: '関数を探して入れる', win: 'Shift+F3', mac: 'fn+Shift+F3', how: '数式バーの左の fx ボタン', kw: '関数の挿入 fx' },
  { id: 'show-formulas', cat: 'formula', title: '数式を表示 / 結果を表示 を切り替える', win: 'Ctrl+Shift+@', mac: 'Ctrl+`', note: '英語キーボードでは Ctrl+`（バッククォート）です。', kw: '数式の表示 確認' },
  { id: 'recalc', cat: 'formula', title: '再計算する', win: 'F9', mac: 'fn+F9', kw: '再計算 更新' },

  // ---- 関数 ----
  { id: 'f-sum', cat: 'func', fn: 'SUM', title: '合計', syntax: '=SUM(範囲)', example: '=SUM(B2:B10) → B2〜B10の合計', kw: 'ごうけい たす' },
  { id: 'f-average', cat: 'func', fn: 'AVERAGE', title: '平均', syntax: '=AVERAGE(範囲)', example: '=AVERAGE(B2:B10)', kw: 'へいきん' },
  { id: 'f-count', cat: 'func', fn: 'COUNT', title: '数値が入っているセルを数える', syntax: '=COUNT(範囲)', example: '=COUNT(B2:B10)', note: '文字も含めて数えるなら COUNTA。', kw: 'かぞえる 個数 件数 COUNTA' },
  { id: 'f-counta', cat: 'func', fn: 'COUNTA', title: '空でないセルを数える', syntax: '=COUNTA(範囲)', example: '=COUNTA(A2:A100) → 名前が入っている人数', kw: 'かぞえる 個数 人数' },
  { id: 'f-max', cat: 'func', fn: 'MAX', title: '最大値 / 最小値（MIN）', syntax: '=MAX(範囲)  =MIN(範囲)', example: '=MAX(C2:C30)', kw: '最大 最小 いちばん MIN' },
  { id: 'f-min', cat: 'func', fn: 'MIN', title: '最小値', syntax: '=MIN(範囲)', example: '=MIN(C2:C30)', kw: '最小' },
  { id: 'f-round', cat: 'func', fn: 'ROUND', title: '四捨五入', syntax: '=ROUND(数値, 桁数)', example: '=ROUND(B2, 0) → 整数に四捨五入', note: '切り捨ては ROUNDDOWN、切り上げは ROUNDUP。', kw: 'ししゃごにゅう 切り捨て 切り上げ ROUNDDOWN ROUNDUP' },
  { id: 'f-if', cat: 'func', fn: 'IF', title: 'もし〜なら A、そうでなければ B', syntax: '=IF(条件, 当てはまるとき, 当てはまらないとき)', example: '=IF(B2>=60, "合格", "不合格")', kw: 'もし 条件 場合分け 判定' },
  { id: 'f-countif', cat: 'func', fn: 'COUNTIF', title: '条件に合うセルを数える', syntax: '=COUNTIF(範囲, 条件)', example: '=COUNTIF(C2:C40, "出席")', note: '条件が2つ以上なら COUNTIFS。', kw: '条件 数える COUNTIFS' },
  { id: 'f-sumif', cat: 'func', fn: 'SUMIF', title: '条件に合う行だけ合計', syntax: '=SUMIF(条件の範囲, 条件, 合計する範囲)', example: '=SUMIF(A2:A50, "1組", D2:D50)', note: '条件が2つ以上なら SUMIFS。', kw: '条件 合計 SUMIFS' },
  { id: 'f-vlookup', cat: 'func', fn: 'VLOOKUP', title: '表から探して値を持ってくる', syntax: '=VLOOKUP(探す値, 表の範囲, 何列目, FALSE)', example: '=VLOOKUP(A2, 名簿!A:C, 3, FALSE)', note: '最後の FALSE（完全一致）を忘れると、違う値が返ることがあります。新しいExcelなら XLOOKUP のほうが簡単です。', kw: 'ぶいるっくあっぷ 検索 探す 参照 名簿' },
  { id: 'f-xlookup', cat: 'func', fn: 'XLOOKUP', title: '表から探して値を持ってくる（新しい版）', syntax: '=XLOOKUP(探す値, 探す列, 持ってくる列, 見つからないとき)', example: '=XLOOKUP(A2, 名簿!A:A, 名簿!C:C, "なし")', kw: '検索 探す 参照' },
  { id: 'f-iferror', cat: 'func', fn: 'IFERROR', title: 'エラーのとき別の表示にする', syntax: '=IFERROR(数式, エラーのときの値)', example: '=IFERROR(VLOOKUP(A2,名簿!A:C,3,FALSE), "")', kw: 'エラー #N/A 消す' },
  { id: 'f-today', cat: 'func', fn: 'TODAY', title: '今日の日付（毎日自動で変わる）', syntax: '=TODAY()', example: '=TODAY()-B2 → 経過日数', note: '固定の日付を入れたいなら Ctrl+; を使います。', kw: '日付 きょう' },
  { id: 'f-concat', cat: 'func', fn: 'CONCAT', title: '文字をつなげる', syntax: '=A2&B2  /  =CONCAT(A2, B2)', example: '=A2&" "&B2 → 「山田 太郎」', kw: 'つなげる 結合 文字列 &' },
  { id: 'f-text', cat: 'func', fn: 'TEXT', title: '数値や日付を好きな形の文字にする', syntax: '=TEXT(値, "形式")', example: '=TEXT(A2, "m月d日")', kw: '表示形式 日付 文字' },
  { id: 'f-left', cat: 'func', fn: 'LEFT', title: '左から何文字か取り出す（RIGHT, MID も）', syntax: '=LEFT(文字, 文字数)', example: '=LEFT(A2, 3)', kw: '取り出す 文字 RIGHT MID' },
  { id: 'f-trim', cat: 'func', fn: 'TRIM', title: '余分なスペースを消す', syntax: '=TRIM(文字)', example: '=TRIM(A2)', kw: 'スペース 空白 削除' },
  { id: 'f-unique', cat: 'func', fn: 'UNIQUE', title: '重複なしの一覧を作る', syntax: '=UNIQUE(範囲)', example: '=UNIQUE(B2:B100)', note: 'Microsoft 365 / Excel 2021 以降。', kw: '重複 一覧 リスト' },
  { id: 'f-filter', cat: 'func', fn: 'FILTER', title: '条件に合う行だけ抜き出す', syntax: '=FILTER(範囲, 条件)', example: '=FILTER(A2:D50, C2:C50="1組")', note: 'Microsoft 365 / Excel 2021 以降。', kw: '抽出 絞り込み' },

  // ---- シート・ファイル・印刷 ----
  { id: 'new-sheet', cat: 'sheet', title: '新しいシートを追加', win: 'Shift+F11', mac: 'fn+Shift+F11', how: 'シート見出しの右の ＋', kw: 'シート追加 タブ' },
  { id: 'rename-sheet', cat: 'sheet', title: 'シート名を変える', win: 'シート見出しをダブルクリック', mac: 'シート見出しをダブルクリック', kw: 'シート名 名前変更' },
  { id: 'save-as', cat: 'sheet', title: '名前を付けて保存', win: 'F12', mac: 'Cmd+Shift+S', kw: '別名保存 コピー保存' },
  { id: 'print', cat: 'sheet', title: '印刷', win: 'Ctrl+P', mac: 'Cmd+P', kw: 'いんさつ プリント' },
  { id: 'fit-page', cat: 'sheet', title: '1ページに収めて印刷', win: 'Ctrl+P → 設定「シートを1ページに印刷」', mac: 'Cmd+P → 拡大縮小で調整', kw: '1枚 はみ出る 印刷 縮小' },
  { id: 'print-area', cat: 'sheet', title: '印刷する範囲を決める', win: '範囲を選ぶ → Alt → P → R → S', mac: '—', how: 'ページレイアウト → 印刷範囲 → 印刷範囲の設定', kw: '印刷範囲' },
  { id: 'zoom', cat: 'sheet', title: '拡大・縮小して見る', win: 'Ctrl+マウスホイール', mac: 'トラックパッドでピンチ', how: '右下のズームバー', kw: 'ズーム 拡大 縮小 見えない' },
];

// 記録した操作の種類 → 「次はこれが使えます」として出す早見表の項目
export const TIPS_FOR_EVENT = {
  insertRow: ['insert-row', 'select-row'],
  insertCol: ['insert-row', 'select-col'],
  deleteRow: ['delete-row', 'select-row'],
  deleteCol: ['delete-row', 'select-col'],
  insertCell: ['insert-row'],
  deleteCell: ['delete-row'],
  bulk: ['fill-down', 'fill-same', 'paste-values'],
  clear: ['undo', 'clear'],
  format: ['format-cells', 'format-painter'],
  sort: ['sort', 'filter'],
  filter: ['filter', 'filter-open'],
  sheetAdd: ['new-sheet', 'rename-sheet'],
  sheetActivate: ['next-sheet'],
  formula: ['fill-down', 'abs-ref'],
  edit: ['edit-cell', 'enter-tab'],
};

export function findShortcut(id) {
  return SHORTCUTS.find((s) => s.id === id);
}

export function findFunction(name) {
  const n = name.toUpperCase();
  return SHORTCUTS.find((s) => s.fn === n);
}
