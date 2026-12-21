const E = require('../engine.js'); const I = require('../icons.js'); const assert = require('assert');
const fs = require('fs'); const path = require('path');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓', name); };
const ROOT = path.join(__dirname, '..');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/u;
const OLD_GLYPHS = '◐◑◒◓△▽◁▷□◇○⊕⊗⊞⊠∩∪⊂⊃♤♧⌂⊥∧⊙⊐🍎🐶🚗🌙⭐🎈🐟🌳🏠⚽🍌🐱🦋🎵☂️🚲🧠✨⏸👶📋👨‍👩‍👧🚀📈🌟🧒🔊🎯👆⚖👀⌫✓✔✘👍⏱💪🌱📊⚠⬆⬇🖨⬇';
t('rotation items: exactly one option is a rotation of target', () => {
  E.makeRotationItems().forEach((it, i) => {
    const rk = E.rotKeys(it.target);
    const hits = it.options.map((o, k) => rk.includes(E.key(o)) ? k : -1).filter(k => k >= 0);
    assert.deepStrictEqual(hits, [it.answer], 'item ' + i);
    assert.ok(it.options.every(Boolean));
    assert.strictEqual(new Set(it.options.map(E.key)).size, 4, 'distinct options item ' + i);
    // shape must be chiral (mirror is not a rotation)
    assert.ok(!rk.includes(E.key(E.mirror(it.target))), 'chiral ' + i);
  });
});
t('matrix items: 5 distinct options, answer present', () => {
  E.makeMatrixItems().forEach((it, i) => {
    assert.strictEqual(it.options.length, 5);
    assert.strictEqual(new Set(it.options.map(E.cellKey)).size, 5, 'distinct ' + i);
    assert.ok(it.answer >= 0 && it.answer < 5);
    assert.strictEqual(it.grid.length, 8);
  });
});
t('figure weights: equations balance, unique correct option', () => {
  E.makeWeightItems().forEach((it, i) => {
    it.eqs.forEach(e => assert.strictEqual(E.weightOf(it, e[0]), E.weightOf(it, e[1]), 'eq ' + i));
    const target = E.weightOf(it, it.q);
    const ok = it.options.map((o, k) => E.weightOf(it, o) === target ? k : -1).filter(k => k >= 0);
    assert.deepStrictEqual(ok, [it.answer], 'item ' + i);
  });
});
t('digit span sequences & check', () => {
  const D = E.makeDigitSpan();
  assert.strictEqual(D.forward.length, 8); assert.strictEqual(D.backward.length, 7);
  D.forward.forEach((p, i) => p.forEach(s => assert.strictEqual(s.length, i + 2)));
  assert.ok(E.checkSpan([3, 8, 1], [3, 8, 1], false));
  assert.ok(E.checkSpan([3, 8, 1], [1, 8, 3], true));
  assert.ok(!E.checkSpan([3, 8, 1], [3, 8, 1], true));
});
t('picture span scoring', () => {
  const T = E.makePictureSpan();
  T.forEach(p => p.forEach(tr => tr.seq.forEach(x => assert.ok(tr.options.includes(x)))));
  assert.strictEqual(E.scorePictureTrial(['a', 'b'], ['a', 'b']), 2);
  assert.strictEqual(E.scorePictureTrial(['a', 'b'], ['b', 'a']), 1);
  assert.strictEqual(E.scorePictureTrial(['a', 'b'], ['a', 'c']), 0);
});
t('picture / symbol banks are font-independent ids with matching SVGs', () => {
  assert.strictEqual(E.PICS.length, 16);
  assert.strictEqual(new Set(E.PICS).size, 16);
  E.PICS.forEach(id => {
    assert.ok(/^[a-z]+$/.test(id), id);
    assert.ok(I.pic(id).includes('<svg'), 'pic svg ' + id);
    assert.ok(I.PIC_NAMES[id], 'pic name ' + id);
  });
  assert.strictEqual(E.GLYPHS.length, 22);
  assert.strictEqual(new Set(E.GLYPHS).size, 22);
  E.GLYPHS.forEach(id => {
    assert.ok(/^[A-Za-z]+$/.test(id), id);
    assert.ok(I.glyph(id).includes('<svg'), 'glyph svg ' + id);
  });
  assert.strictEqual(E.CODE_SYMBOLS.length, 9);
  assert.strictEqual(new Set(E.CODE_SYMBOLS).size, 9);
  E.CODE_SYMBOLS.forEach(id => {
    assert.ok(/^[A-Za-z]+$/.test(id), id);
    assert.ok(I.code(id).includes('<svg'), 'code svg ' + id);
  });
  ['brain', 'sparkle', 'child', 'clipboard', 'family', 'rocket', 'chart', 'star', 'timer', 'scale'].forEach(name => {
    assert.ok(I.ui(name).includes('<svg'), 'ui svg ' + name);
  });
});
t('shipped UI files do not rely on raw emoji or symbol fonts', () => {
  ['index.html', 'app.js', 'engine.js', 'icons.js', 'style.css'].forEach(file => {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(!EMOJI_RE.test(text), file + ' still contains emoji/symbol glyphs');
    for (const ch of OLD_GLYPHS) assert.ok(!text.includes(ch), file + ' still contains ' + ch);
  });
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('icons.js'));
  assert.ok(!html.includes('🧠'));
  assert.ok(html.includes('rel="icon"'));
  assert.ok(html.includes('image/svg+xml'));
});
t('symbol search: present flag correct', () => {
  E.makeSymbolSearch(80).forEach(r => assert.strictEqual(r.search.some(g => r.targets.includes(g)), r.present));
});
t('block design scoring', () => {
  assert.strictEqual(E.scoreBlock({ limit: 60 }, true, 10), 3);
  assert.strictEqual(E.scoreBlock({ limit: 60 }, true, 40), 2);
  assert.strictEqual(E.scoreBlock({ limit: 60 }, false, 40), 0);
  const max = E.BLOCKS.length * 3; assert.strictEqual(E.meta('BD').max, max);
});
t('maxima match item banks', () => {
  assert.strictEqual(E.meta('SI').max, E.SIMILARITIES.length * 2);
  assert.strictEqual(E.meta('VC').max, E.VOCABULARY.length * 2);
  assert.strictEqual(E.meta('VP').max, E.makeRotationItems().length);
  assert.strictEqual(E.meta('MR').max, E.makeMatrixItems().length);
  assert.strictEqual(E.meta('FW').max, E.makeWeightItems().length);
  assert.strictEqual(E.meta('DS').max, 16 + 14);
  assert.strictEqual(E.meta('PS').max, 6 * 2 * 2);
});
t('average performance -> ~100 at every age; age adjustment works', () => {
  for (let age = 6; age <= 16; age++) {
    const res = {}; E.SUBTESTS.forEach(s => res[s.id] = Math.round(E.expected(s.id, age).mean));
    const sc = E.scoreAll(res, age);
    assert.ok(Math.abs(sc.total.score - 100) <= 4, 'age ' + age + ' got ' + sc.total.score);
    sc.indexes.forEach(ix => assert.ok(Math.abs(ix.score - 100) <= 7, ix.id + ' ' + ix.score));
  }
  const res8 = {}; E.SUBTESTS.forEach(s => res8[s.id] = Math.round(E.expected(s.id, 8).mean));
  assert.ok(E.scoreAll(res8, 6).total.score > 115, 'same raw scores higher for younger child');
  assert.ok(E.scoreAll(res8, 12).total.score < 85, 'same raw scores lower for older child');
});
t('extremes clamp & monotonic', () => {
  const zero = {}, full = {}; E.SUBTESTS.forEach(s => { zero[s.id] = 0; full[s.id] = s.max || 120; });
  const z = E.scoreAll(zero, 10).total.score, f = E.scoreAll(full, 10).total.score;
  assert.ok(z >= 40 && z < 60, 'zero ' + z); assert.ok(f <= 160 && f > 140, 'full ' + f);
  let prev = 0; for (let raw = 0; raw <= 28; raw++) { const s = E.scaled('SI', raw, 9); assert.ok(s >= prev); prev = s; }
});
t('partial battery & strengths/weaknesses', () => {
  const sc = E.scoreAll({ SI: 25, VC: 28, BD: 6, VP: 3 }, 10);
  assert.strictEqual(sc.indexes.length, 2); assert.strictEqual(sc.total.nSubtests, 4);
  assert.deepStrictEqual(sc.strengths, ['語文理解']); assert.deepStrictEqual(sc.weaknesses, ['視覺空間']);
  assert.strictEqual(E.scoreAll({}, 10).total, null);
});
t('percentile sanity', () => {
  assert.ok(Math.abs(E.percentile(100) - 50) < 0.2); assert.ok(Math.abs(E.percentile(115) - 84.1) < 0.3); assert.ok(Math.abs(E.percentile(130) - 97.7) < 0.3);
});
// print a norm table for reference
console.log('\nAge | expected raw per subtest');
for (let a = 6; a <= 16; a += 2) console.log(a, E.SUBTESTS.map(s => s.id + ':' + E.expected(s.id, a).mean.toFixed(1)).join(' '));
console.log('\n' + n + ' tests passed');
E.makeRotationItems().forEach((it,i)=>assert.notStrictEqual(E.key(it.options[it.answer]), E.key(it.target), 'correct option looks identical to target '+i));
console.log('✓ correct rotation always visibly rotated');
