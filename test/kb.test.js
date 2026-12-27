const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../kb.js');
test('standard layout', () => {
  assert.equal(K.mapKey('standard', 'KeyH', 'h', false), 'ا');
  assert.equal(K.mapKey('standard', 'KeyB', 'b', false), 'لا');
  assert.equal(K.mapKey('standard', 'KeyQ', 'Q', true), 'َ');
  assert.equal(K.mapKey('standard', 'Slash', '?', true), '؟');
  assert.equal(K.mapKey('standard', 'Digit5', '5', false, true), '٥');
  assert.equal(K.mapKey('standard', 'Enter', 'Enter', false), null);
  const letters = K.ROWS.flat().map(k => k[2]).filter(c => /[\u0621-\u064A]/.test(c));
  assert.ok(letters.length >= 34);
});
test('phonetic layout', () => {
  const type = s => [...s].map(c => K.mapKey('phonetic', '', c, false) || c).join('');
  assert.equal(type('slam'), 'سلام'); assert.equal(type('Hbyby'), 'حبيبي'); assert.equal(type('Sbaa'), 'صباا');
  assert.equal(K.mapKey('phonetic', '', '3', false, true), '٣'); assert.equal(K.mapKey('phonetic', '', '!', false), null);
});
test('editing helpers', () => {
  assert.deepEqual(K.insert('سلم', 2, 2, 'ا'), { value: 'سلام', caret: 3 });
  assert.deepEqual(K.insert('abc', 0, 3, 'x'), { value: 'x', caret: 1 });
  assert.deepEqual(K.backspace('سلام', 4, 4), { value: 'سلا', caret: 3 });
  assert.deepEqual(K.backspace('ab', 0, 2), { value: '', caret: 0 });
  assert.deepEqual(K.backspace('a😀', 3, 3), { value: 'a', caret: 1 });
  assert.equal(K.toIndic('OMR 12'), 'OMR ١٢');
});
test('suggestions', () => {
  assert.ok(K.COMMON.length > 120); assert.equal(new Set(K.COMMON).size, K.COMMON.length);
  assert.ok(K.suggest('مس').includes('مساء الخير')); assert.ok(K.suggest('مس').includes('مسقط'));
  assert.ok(K.suggest('اهل').includes('أهلا وسهلا')); assert.deepEqual(K.suggest(''), []); assert.ok(K.suggest('ش', 3).length <= 3);
  assert.deepEqual(K.lastWord('أنا في مسق', 10), { word: 'مسق', start: 7 }); assert.deepEqual(K.lastWord('hi ', 3), { word: '', start: 3 });
});
test('wrong layout fix', () => {
  assert.equal(K.fixLayout('hgsghl ugd;l', 'toArabic'), 'السلام عليكم');
  assert.equal(K.fixLayout('السلام', 'toLatin'), 'hgsghl');
  assert.equal(K.fixLayout('HGSGHL', 'toArabic'), 'السلام');
});
test('harakat, digits, romanize, history', () => {
  assert.equal(K.stripHarakat('مَرْحَبًا'), 'مرحبا'); assert.equal(K.toWestern('٢٠٢٦ ۱۲'), '2026 12');
  assert.equal(K.romanize('شكرا'), 'shkra'); assert.equal(K.romanize('مُحَمَّد'), 'muhammad'); assert.equal(K.romanize('حبيبي'), 'hbibi');
  const h = K.history(); h.push('a'); h.push('ab'); assert.equal(h.undo('abc'), 'ab'); assert.equal(h.undo('ab'), 'a'); assert.equal(h.redo('a'), 'ab'); assert.equal(h.undo('ab'), 'a'); assert.equal(h.undo('a'), null);
});
