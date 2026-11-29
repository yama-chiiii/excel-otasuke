// 使い方:
//   node scripts/build-manifest.mjs https://<GitHubユーザー名>.github.io/excel-otasuke   → manifest.xml
//   node scripts/build-manifest.mjs --local                                               → manifest.local.xml（https://localhost:3000）
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
if (!arg) {
  console.error('URL を指定してください。例: node scripts/build-manifest.mjs https://yourname.github.io/excel-otasuke');
  process.exit(1);
}

const local = arg === '--local';
const base = (local ? 'https://localhost:3000' : arg).replace(/\/+$/, '');
if (!/^https:\/\//.test(base)) {
  console.error('Office アドインは https の URL が必要です: ' + base);
  process.exit(1);
}

const out = local ? 'manifest.local.xml' : 'manifest.xml';
const xml = readFileSync(join(root, 'manifest.template.xml'), 'utf8')
  .replace(/^<!--.*-->\n/m, '')
  .replaceAll('{{BASE_URL}}', base)
  // 本番用と開発用を同時に入れられるよう ID を分ける
  .replaceAll('{{ID}}', local ? '82d44f32-afcd-4e6a-b6bf-d0cfbb4208ad' : '103fda17-212f-4c7e-8e8a-d05ace21df6e')
  .replaceAll('{{SUFFIX}}', local ? '（開発用）' : '');

writeFileSync(join(root, out), xml);
console.log(`${out} を作りました（${base}）`);
