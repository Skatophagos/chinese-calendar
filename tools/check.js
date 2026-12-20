#!/usr/bin/env node
/* Run the engine against the month table in data.json: node tools/check.js
   For every regime-year whose calendar is known, each month's first day in the table is looked up
   among the first days the engine computes from that calendar's own constants. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
require(path.join(root, 'engine.js'));
const C = globalThis.Cal, D = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const part = (a, b) => app.slice(app.indexOf(a), app.indexOf(b));
// the unpacking of the sky tables and the table of which calendar a regime used are read from app.js itself
const EC = new Map();
const unpack = new Function('C', 'EC', part('function unpack', '/* which calendar') + ';return unpack')(C, EC);
const USE = new Function(part('const until', 'const VIRT') + ';return USE')();
unpack(D);
const CAL = Object.fromEntries(D.cals.map(c => [c.id, c])), engine = {}, score = {}, seen = new Set();
const starts = (id, y) => { const e = engine[id] ??= { md: C.model(CAL[id].p), by: new Map(), memo: new Map() };
  if (!e.by.has(y)) e.by.set(y, new Set([y - 1, y, y + 1].flatMap(z => C.year(e.md, z, e.memo).map(m => m.f))));
  return e.by.get(y) };
for (const r of D.reg) for (const [y, first, lengths, , , , irregular] of r.y) {
  const id = USE[r.id]?.(y); if (!id) continue;
  let f = first;
  [...lengths].forEach((ch, i) => {
    if (irregular) f = irregular[i];
    const key = id + f; if (!seen.has(key)) { seen.add(key); const s = score[id] ??= [0, 0]; s[1]++; if (starts(id, y).has(f)) s[0]++ }
    f += ch.charCodeAt(0) - 87;
  });
}
let ok = 0, all = 0;
for (const c of D.cals) if (score[c.id]) { const [a, b] = score[c.id]; ok += a; all += b;
  console.log(c.id.padEnd(11), `${a}/${b}`.padStart(11), (100 * a / b).toFixed(2).padStart(7) + '%', c.en) }
console.log('total'.padEnd(11), `${ok}/${all}`.padStart(11), (100 * ok / all).toFixed(2).padStart(7) + '%');
