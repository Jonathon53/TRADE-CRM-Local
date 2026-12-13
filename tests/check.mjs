import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('../frontend/index.html',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const seedMatch=html.match(/const DEFAULT_SEED_DATA = ([\s\S]*?);\n/);
assert.ok(seedMatch,'Expected V2.1 seed data');
const seed=JSON.parse(seedMatch[1]);
for(const [key,value] of Object.entries(seed)){
 if(Array.isArray(value)&&key!=='users') assert.equal(value.length,0,key);
}
assert.deepEqual(seed.exchangeRates,{USD:1});
assert.ok(Object.values(seed.companyProfile).every(x=>x===''));
assert.equal(seed.users.length,1);
assert.equal(seed.currentUserId,'LOCAL-SETUP');
assert.ok(html.includes('TRADE_CRM_V2_1_CLEAN_PREVIEW_DATA'));
assert.ok(!html.includes('STORE.resetDemo'));
assert.ok(!html.includes('848-291044-838'));
assert.ok(!html.includes('Desert Star Trading'));
for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) new vm.Script(match[1]);
const templates=JSON.parse(html.match(/const TRADE_PAPER_TEMPLATES = (.*);/)[1]);
for(const [key,template] of Object.entries(templates)){
 assert.ok(!template.includes('APX-NAV-123EU'),key);
 for(const match of template.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) new vm.Script(match[1]);
}
console.log('PASS: empty business data, clean storage namespace, no demo reset, JavaScript syntax and document template checks.');
