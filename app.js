(function () {
  'use strict';
  var K = window.KB, $ = function (id) { return document.getElementById(id); }, ta = $('text'), shift = false, KEY = 'arabic-kb-v1', H = K.history(), SK = 'arabic-kb-snips', snips = [];
  try { snips = JSON.parse(localStorage.getItem(SK)) || []; } catch (e) {}
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { ta.value = s.text || ''; $('layout').value = s.layout || 'standard'; $('phys').checked = s.phys !== false; $('indic').checked = !!s.indic; $('size').value = s.size || 1.6; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ text: ta.value, layout: $('layout').value, phys: $('phys').checked, indic: $('indic').checked, size: $('size').value })); } catch (e) {} }
  function update() { ta.style.fontSize = $('size').value + 'rem'; var w = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; $('count').textContent = w + ' words · ' + Array.from(ta.value).length + ' characters'; save(); $('rom').textContent = ta.value.trim() ? 'Reads roughly: ' + K.romanize(ta.value.slice(-300)) : ''; sugg(); var hs = H.sizes(); $('undo').disabled = !hs[0]; $('redo').disabled = !hs[1]; }
  function remember() { H.push(ta.value); }
  function setAll(v) { remember(); ta.value = v; ta.setSelectionRange(v.length, v.length); update(); }
  function sugg() {
    var box = $('sugg'); box.textContent = ''; var lw = K.lastWord(ta.value, ta.selectionStart);
    K.suggest(lw.word, 6).forEach(function (w) { box.appendChild(btn(w, null, 'chip', function () { remember(); ta.value = ta.value.slice(0, lw.start) + w + ' ' + ta.value.slice(ta.selectionStart); var c = lw.start + w.length + 1; ta.setSelectionRange(c, c); update(); ta.focus(); })); });
  }
  function flash(code) { var b = document.querySelector('[data-code="' + code + '"]'); if (!b) return; b.classList.add('hit'); setTimeout(function () { b.classList.remove('hit'); }, 160); }
  function selOr(fn) { var a = ta.selectionStart, z = ta.selectionEnd, v = ta.value; if (z > a) { remember(); ta.value = v.slice(0, a) + fn(v.slice(a, z)) + v.slice(z); update(); } else setAll(fn(v)); }
  function put(text) { remember(); var r = K.insert(ta.value, ta.selectionStart, ta.selectionEnd, text); ta.value = r.value; ta.setSelectionRange(r.caret, r.caret); update(); }
  function back() { remember(); var r = K.backspace(ta.value, ta.selectionStart, ta.selectionEnd); ta.value = r.value; ta.setSelectionRange(r.caret, r.caret); update(); }
  function btn(label, sub, cls, fn, aria) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.appendChild(document.createTextNode(label)); if (sub) { var s = document.createElement('small'); s.textContent = sub; b.appendChild(s); } if (aria) b.setAttribute('aria-label', aria); b.addEventListener('mousedown', function (e) { e.preventDefault(); }); b.onclick = fn; return b; }
  function draw() {
    var kb = $('kb'); kb.textContent = '';
    K.ROWS.forEach(function (row, ri) {
      var r = document.createElement('div'); r.className = 'r'; r.dir = 'ltr';
      if (ri === 3) r.appendChild(btn('Shift', null, 'wide' + (shift ? ' on' : ''), function () { shift = !shift; draw(); }));
      row.forEach(function (k) { var ch = K.mapKey('standard', k[0], k[1], shift, $('indic').checked); var kbtn = btn(ch === 'ّ' || /[\u064B-\u0652]/.test(ch) ? '◌' + ch : ch, k[1], null, function () { put(ch); if (shift) { shift = false; draw(); } }, ch); kbtn.dataset.code = k[0]; r.appendChild(kbtn); });
      if (ri === 0) r.appendChild(btn('⌫', null, 'wide', back, 'Backspace'));
      if (ri === 2) r.appendChild(btn('↵', null, 'wide', function () { put('\n'); }, 'New line'));
      kb.appendChild(r);
    });
    var sp = document.createElement('div'); sp.className = 'r'; sp.appendChild(btn('،', null, null, function () { put('،'); })); sp.appendChild(btn('space', null, 'space', function () { put(' '); })); sp.appendChild(btn('؟', null, null, function () { put('؟'); })); kb.appendChild(sp);
  }
  K.HARAKAT.forEach(function (h) { $('har').appendChild(btn('◌' + h[0], h[1], null, function () { put(h[0]); }, h[1])); });
  $('phon').textContent = Object.keys(K.PHONETIC).map(function (k) { return k + ' = ' + K.PHONETIC[k]; }).join('   ');
  ta.addEventListener('keydown', function (e) {
    if (!$('phys').checked || e.ctrlKey || e.metaKey || e.altKey) return;
    var ch = K.mapKey($('layout').value, e.code, e.key, e.shiftKey, $('indic').checked);
    if (ch != null) { e.preventDefault(); put(ch); flash(e.code); }
    else if (e.key === 'Backspace') flash('Backspace');
  });
  ta.addEventListener('input', update); ta.addEventListener('beforeinput', remember);
  ['click', 'keyup'].forEach(function (k) { ta.addEventListener(k, sugg); });
  ['السلام عليكم', 'شكرا', 'إن شاء الله', 'ما شاء الله', 'الحمد لله', 'صباح الخير', 'مساء الخير', 'مع السلامة', 'عيد مبارك', 'رمضان كريم'].forEach(function (p) { $('quick').appendChild(btn(p, null, 'chip', function () { put((ta.value && !/\s$/.test(ta.value.slice(0, ta.selectionStart)) ? ' ' : '') + p + ' '); })); });
  $('undo').onclick = function () { var v = H.undo(ta.value); if (v != null) { ta.value = v; update(); } };
  $('redo').onclick = function () { var v = H.redo(ta.value); if (v != null) { ta.value = v; update(); } };
  ta.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); $(e.shiftKey ? 'redo' : 'undo').click(); } });
  $('fixAr').onclick = function () { selOr(function (t) { return K.fixLayout(t, 'toArabic'); }); };
  $('fixEn').onclick = function () { selOr(function (t) { return K.fixLayout(t, 'toLatin'); }); };
  $('noHar').onclick = function () { selOr(K.stripHarakat); };
  $('digW').onclick = function () { selOr(K.toWestern); }; $('digA').onclick = function () { selOr(K.toIndic); };
  $('speak').onclick = function () { if (!window.speechSynthesis || !ta.value.trim()) return; var u = new SpeechSynthesisUtterance(ta.value); u.lang = 'ar-SA'; var v = speechSynthesis.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0]; if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); };
  $('dl').onclick = function () { var b = new Blob([ta.value], { type: 'text/plain;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'arabic-text.txt'; document.body.appendChild(a); a.click(); a.remove(); };
  function paintSnips() { var box = $('snips'); box.textContent = ''; snips.forEach(function (t, i) { var w = document.createElement('span'); w.className = 'snip'; w.appendChild(btn(t.length > 40 ? t.slice(0, 40) + '…' : t, null, 'chip', function () { put(t); })); w.appendChild(btn('✕', null, 'x', function () { snips.splice(i, 1); try { localStorage.setItem(SK, JSON.stringify(snips)); } catch (e) {} paintSnips(); }, 'Remove snippet')); box.appendChild(w); }); }
  $('snap').onclick = function () { var a = ta.selectionStart, z = ta.selectionEnd, t = (z > a ? ta.value.slice(a, z) : ta.value).trim(); if (!t || snips.indexOf(t) >= 0) return; snips.unshift(t); snips = snips.slice(0, 20); try { localStorage.setItem(SK, JSON.stringify(snips)); } catch (e) {} paintSnips(); };
  paintSnips();
  ['layout', 'phys', 'indic', 'size'].forEach(function (k) { $(k).addEventListener('change', function () { draw(); update(); }); $(k).addEventListener('input', update); });
  $('copy').onclick = function () { navigator.clipboard.writeText(ta.value).then(function () { $('copy').textContent = 'Copied'; setTimeout(function () { $('copy').textContent = 'Copy'; }, 1200); }); };
  $('wa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(ta.value), '_blank', 'noopener'); };
  $('search').onclick = function () { window.open('https://www.google.com/search?q=' + encodeURIComponent(ta.value), '_blank', 'noopener'); };
  $('clear').onclick = function () { setAll(''); ta.focus(); };
  draw(); update();
})();
