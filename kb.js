/* Arabic keyboard layouts and text editing helpers. Browser: window.KB. Node: require('./kb.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Standard Arabic (101) layout: [code, latin label, base, shift]
  var ROWS = [
    [['Backquote', '`', 'ذ', 'ّ'], ['Digit1', '1', '1', '!'], ['Digit2', '2', '2', '@'], ['Digit3', '3', '3', '#'], ['Digit4', '4', '4', '$'], ['Digit5', '5', '5', '%'], ['Digit6', '6', '6', '^'], ['Digit7', '7', '7', '&'], ['Digit8', '8', '8', '*'], ['Digit9', '9', '9', ')'], ['Digit0', '0', '0', '('], ['Minus', '-', '-', '_'], ['Equal', '=', '=', '+']],
    [['KeyQ', 'q', 'ض', 'َ'], ['KeyW', 'w', 'ص', 'ً'], ['KeyE', 'e', 'ث', 'ُ'], ['KeyR', 'r', 'ق', 'ٌ'], ['KeyT', 't', 'ف', 'لإ'], ['KeyY', 'y', 'غ', 'إ'], ['KeyU', 'u', 'ع', '‘'], ['KeyI', 'i', 'ه', '÷'], ['KeyO', 'o', 'خ', '×'], ['KeyP', 'p', 'ح', '؛'], ['BracketLeft', '[', 'ج', '>'], ['BracketRight', ']', 'د', '<'], ['Backslash', '\\', '\\', '|']],
    [['KeyA', 'a', 'ش', 'ِ'], ['KeyS', 's', 'س', 'ٍ'], ['KeyD', 'd', 'ي', ']'], ['KeyF', 'f', 'ب', '['], ['KeyG', 'g', 'ل', 'لأ'], ['KeyH', 'h', 'ا', 'أ'], ['KeyJ', 'j', 'ت', 'ـ'], ['KeyK', 'k', 'ن', '،'], ['KeyL', 'l', 'م', '/'], ['Semicolon', ';', 'ك', ':'], ['Quote', "'", 'ط', '"']],
    [['KeyZ', 'z', 'ئ', '~'], ['KeyX', 'x', 'ء', 'ْ'], ['KeyC', 'c', 'ؤ', '}'], ['KeyV', 'v', 'ر', '{'], ['KeyB', 'b', 'لا', 'لآ'], ['KeyN', 'n', 'ى', 'آ'], ['KeyM', 'm', 'ة', '’'], ['Comma', ',', 'و', ','], ['Period', '.', 'ز', '.'], ['Slash', '/', 'ظ', '؟']]
  ];
  var BY_CODE = {}; ROWS.forEach(function (r) { r.forEach(function (k) { BY_CODE[k[0]] = k; }); });
  // Phonetic layout: Latin letter → Arabic letter with a similar sound
  var PHONETIC = { a: 'ا', A: 'آ', b: 'ب', t: 'ت', T: 'ط', v: 'ث', j: 'ج', H: 'ح', x: 'خ', d: 'د', V: 'ذ', r: 'ر', z: 'ز', s: 'س', c: 'ش', S: 'ص', D: 'ض', Z: 'ظ', e: 'ع', g: 'غ', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي', Y: 'ى', o: 'ة', u: 'ء', U: 'ئ', W: 'ؤ', i: 'إ', I: 'أ', ',': '،', '?': '؟', ';': '؛' };
  var HARAKAT = [['َ', 'fatha'], ['ِ', 'kasra'], ['ُ', 'damma'], ['ْ', 'sukun'], ['ّ', 'shadda'], ['ً', 'tanween fath'], ['ٍ', 'tanween kasr'], ['ٌ', 'tanween damm'], ['ـ', 'tatweel']];
  var INDIC = '٠١٢٣٤٥٦٧٨٩';
  /** character for a key press, or null to let the browser handle it */
  function mapKey(layout, code, key, shift, indicDigits) {
    if (layout === 'phonetic') { if (PHONETIC[key]) return PHONETIC[key]; if (indicDigits && /^[0-9]$/.test(key)) return INDIC[+key]; return null; }
    var k = BY_CODE[code]; if (!k) return null;
    var ch = shift ? k[3] : k[2];
    if (indicDigits && /^[0-9]$/.test(ch)) ch = INDIC[+ch];
    return ch;
  }
  /** insert text at selection → {value, caret} */
  function insert(value, start, end, text) { value = String(value || ''); start = start == null ? value.length : start; end = end == null ? start : end; return { value: value.slice(0, start) + text + value.slice(end), caret: start + text.length }; }
  /** delete selection, or one character before the caret (a whole lam-alef or emoji counts as one) */
  function backspace(value, start, end) {
    value = String(value || ''); if (start !== end) return { value: value.slice(0, start) + value.slice(end), caret: start };
    if (!start) return { value: value, caret: 0 };
    var before = value.slice(0, start), cut = 1;
    if (/[\uD800-\uDFFF]$/.test(before)) cut = 2;
    return { value: before.slice(0, before.length - cut) + value.slice(start), caret: start - cut };
  }
  function toIndic(s) { return String(s || '').replace(/[0-9]/g, function (d) { return INDIC[+d]; }); }
  return { ROWS: ROWS, BY_CODE: BY_CODE, PHONETIC: PHONETIC, HARAKAT: HARAKAT, mapKey: mapKey, insert: insert, backspace: backspace, toIndic: toIndic };
});
