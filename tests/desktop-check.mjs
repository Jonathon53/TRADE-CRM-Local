import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const ui = readFileSync(resolve(root, 'frontend/index.html'), 'utf8');
const main = readFileSync(resolve(root, 'desktop/main.cjs'), 'utf8');

assert.equal(pkg.main, 'desktop/main.cjs');
assert.ok(existsSync(resolve(root, pkg.main)));
assert.ok(existsSync(resolve(root, 'desktop/preload.cjs')));
assert.match(main, /frontend', 'index\.html'/);
assert.match(main, /nodeIntegration:\s*false/);
assert.match(main, /contextIsolation:\s*true/);
assert.match(main, /sandbox:\s*true/);
assert.match(main, /TRADE-CRM-V2\.1/);
assert.match(ui, /<title>TRADE CRM V2\.1/);
assert.match(ui, /#eef1f4/i);
assert.match(ui, /#151725/i);
assert.match(ui, /TRADE_CRM_V2_1_CLEAN_PREVIEW_DATA/);
assert.ok(!pkg.build.files.some(entry => entry.startsWith('data/') || entry.includes('.env')));
assert.ok(!pkg.build.files.includes('database/**/*'));
assert.equal(pkg.build.appId,'com.tradecrm.desktop');
assert.equal(pkg.build.nsis.deleteAppDataOnUninstall,false);
assert.equal(pkg.build.nsis.perMachine,false);
assert.doesNotMatch(main,/autoUpdater|clearStorageData|clearCache/);
assert.match(ui,/TRADE_CRM_THEME/);
console.log('PASS: V2.1 source selection, desktop entry, sandbox, stable storage namespace, safe packaging selection.');
