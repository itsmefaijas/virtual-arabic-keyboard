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
  /* Common words and phrases for suggestions and the quick bar. */
  var COMMON = ('السلام عليكم|وعليكم السلام|مرحبا|أهلا وسهلا|صباح الخير|مساء الخير|شكرا|شكرا جزيلا|عفوا|من فضلك|لو سمحت|إن شاء الله|ما شاء الله|الحمد لله|بسم الله|نعم|لا|كيف حالك|بخير|مع السلامة|إلى اللقاء|تفضل|آسف|مبروك|عيد مبارك|رمضان كريم|جمعة مباركة|' +
    'أنا|أنت|هو|هي|نحن|هم|هذا|هذه|ذلك|التي|الذي|في|من|إلى|على|عن|مع|بعد|قبل|عند|كل|بين|حتى|لكن|أو|ثم|إذا|لأن|أيضا|جدا|فقط|' +
    'اليوم|غدا|أمس|الآن|الساعة|الوقت|الأسبوع|الشهر|السنة|صباحا|مساء|' +
    'سيارة|ورشة|خدمة|صيانة|زيت|فحص|موعد|سعر|ريال|درهم|دينار|مجانا|عرض|خصم|طلب|توصيل|عنوان|هاتف|رقم|واتساب|موقع|شركة|عمل|موظف|عميل|فاتورة|دفع|' +
    'مسقط|صحار|صلالة|نزوى|صور|دبي|أبوظبي|الشارقة|الرياض|الدوحة|الكويت|المنامة|عمان|الإمارات|السعودية|قطر|البحرين|' +
    'بيت|مدرسة|مسجد|سوق|مطعم|مستشفى|صيدلية|مطار|فندق|ماء|قهوة|شاي|خبز|أكل|كبير|صغير|جديد|جميل|سريع|سهل|مهم|ممكن|يوجد|أريد|أحتاج|ساعدني|أين|متى|كم|لماذا|ماذا|كيف|هل').split('|');
  /** words starting with what is typed (alef forms count as one) */
  function suggest(prefix, k) {
    var norm = function (s) { return String(s).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا'); }, p = norm(prefix || '');
    if (!p) return []; return COMMON.filter(function (w) { return norm(w).indexOf(p) === 0 && norm(w) !== p; }).slice(0, k || 6);
  }
  /** the word being typed just before the caret */
  function lastWord(value, caret) { var b = String(value || '').slice(0, caret == null ? String(value || '').length : caret), m = b.match(/[\u0600-\u06FF]+$/); return m ? { word: m[0], start: b.length - m[0].length } : { word: '', start: b.length }; }
  /** text typed with the wrong keyboard: 'toArabic' turns hgsghl into السلام, 'toLatin' the other way */
  function fixLayout(s, dir) {
    var a2l = {}, l2a = {}; ROWS.forEach(function (r) { r.forEach(function (k) { if (/[a-z;',.\[\]`\/]/.test(k[1])) { l2a[k[1]] = k[2]; if (!(k[2] in a2l)) a2l[k[2]] = k[1]; } }); });
    s = String(s || '');
    if (dir === 'toLatin') return s.split('').map(function (c) { return a2l[c] || c; }).join('');
    return s.split('').map(function (c) { var lc = c.toLowerCase(); return l2a[lc] !== undefined && /[a-z;',.\[\]`\/]/.test(lc) ? l2a[lc] : c; }).join('');
  }
  function stripHarakat(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u0640]/g, ''); }
  function toWestern(s) { return String(s || '').replace(/[٠-٩]/g, function (d) { return String(INDIC.indexOf(d)); }).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }); }
  /** rough Latin reading, to check what was typed */
  var ROM = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'aa', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': "'", 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': "'", 'ئ': "'", 'ؤ': "'", 'َ': 'a', 'ِ': 'i', 'ُ': 'u', 'ً': 'an', 'ٍ': 'in', 'ٌ': 'un', '،': ',', '؟': '?', '؛': ';' };
  function romanize(s) {
    var out = '', a = Array.from(String(s || '')), lastC = '', lastAt = 0;
    a.forEach(function (c, i) {
      if (c === 'ّ') { if (lastC) { out = out.slice(0, lastAt) + lastC + out.slice(lastAt); lastAt += lastC.length; } return; }
      if (c === 'ْ' || c === 'ـ') return;
      if ((c === 'و' || c === 'ي') && i > 0 && /[\u0621-\u064A]/.test(a[i - 1]) && a[i - 1] !== 'ا') { out += c === 'و' ? (i < a.length - 1 && /[اىة]/.test(a[i + 1]) ? 'w' : 'u') : (i < a.length - 1 && /[اىة]/.test(a[i + 1]) ? 'y' : 'i'); return; }
      out += ROM[c] != null ? ROM[c] : toWestern(c);
      if (/[\u0621-\u064A]/.test(c) && !/[اأإآىة]/.test(c)) { lastC = ROM[c] || ''; lastAt = out.length; }
    });
    return out.replace(/\bal(?=[tdsznrl])/g, 'al-').replace(/aa+/g, 'aa');
  }
  /** undo history of text states */
  function history(limit) { var past = [], future = []; limit = limit || 100; return { push: function (v) { if (past[past.length - 1] === v) return; past.push(v); if (past.length > limit) past.shift(); future = []; }, undo: function (cur) { if (!past.length) return null; future.push(cur); return past.pop(); }, redo: function (cur) { if (!future.length) return null; past.push(cur); return future.pop(); }, sizes: function () { return [past.length, future.length]; } }; }
  return { COMMON: COMMON, suggest: suggest, lastWord: lastWord, fixLayout: fixLayout, stripHarakat: stripHarakat, toWestern: toWestern, romanize: romanize, history: history, ROWS: ROWS, BY_CODE: BY_CODE, PHONETIC: PHONETIC, HARAKAT: HARAKAT, mapKey: mapKey, insert: insert, backspace: backspace, toIndic: toIndic };
});
