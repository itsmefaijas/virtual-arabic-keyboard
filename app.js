(function () {
  'use strict';
  var K = window.KB, $ = function (id) { return document.getElementById(id); }, ta = $('text'), shift = false, KEY = 'arabic-kb-v1';
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { ta.value = s.text || ''; $('layout').value = s.layout || 'standard'; $('phys').checked = s.phys !== false; $('indic').checked = !!s.indic; $('size').value = s.size || 1.6; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ text: ta.value, layout: $('layout').value, phys: $('phys').checked, indic: $('indic').checked, size: $('size').value })); } catch (e) {} }
  function update() { ta.style.fontSize = $('size').value + 'rem'; var w = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; $('count').textContent = w + ' words · ' + Array.from(ta.value).length + ' characters'; save(); }
  function put(text) { var r = K.insert(ta.value, ta.selectionStart, ta.selectionEnd, text); ta.value = r.value; ta.setSelectionRange(r.caret, r.caret); update(); }
  function back() { var r = K.backspace(ta.value, ta.selectionStart, ta.selectionEnd); ta.value = r.value; ta.setSelectionRange(r.caret, r.caret); update(); }
  function btn(label, sub, cls, fn, aria) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.appendChild(document.createTextNode(label)); if (sub) { var s = document.createElement('small'); s.textContent = sub; b.appendChild(s); } if (aria) b.setAttribute('aria-label', aria); b.addEventListener('mousedown', function (e) { e.preventDefault(); }); b.onclick = fn; return b; }
  function draw() {
    var kb = $('kb'); kb.textContent = '';
    K.ROWS.forEach(function (row, ri) {
      var r = document.createElement('div'); r.className = 'r'; r.dir = 'ltr';
      if (ri === 3) r.appendChild(btn('Shift', null, 'wide' + (shift ? ' on' : ''), function () { shift = !shift; draw(); }));
      row.forEach(function (k) { var ch = K.mapKey('standard', k[0], k[1], shift, $('indic').checked); r.appendChild(btn(ch === 'ّ' || /[\u064B-\u0652]/.test(ch) ? '◌' + ch : ch, k[1], null, function () { put(ch); if (shift) { shift = false; draw(); } }, ch)); });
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
    if (ch != null) { e.preventDefault(); put(ch); }
  });
  ta.addEventListener('input', update);
  ['layout', 'phys', 'indic', 'size'].forEach(function (k) { $(k).addEventListener('change', function () { draw(); update(); }); $(k).addEventListener('input', update); });
  $('copy').onclick = function () { navigator.clipboard.writeText(ta.value).then(function () { $('copy').textContent = 'Copied'; setTimeout(function () { $('copy').textContent = 'Copy'; }, 1200); }); };
  $('wa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(ta.value), '_blank', 'noopener'); };
  $('search').onclick = function () { window.open('https://www.google.com/search?q=' + encodeURIComponent(ta.value), '_blank', 'noopener'); };
  $('clear').onclick = function () { ta.value = ''; update(); ta.focus(); };
  draw(); update();
})();
