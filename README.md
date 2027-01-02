# Virtual Arabic Keyboard

Type Arabic on any computer without installing a keyboard: click the keys on screen, or type with your own keyboard using the standard Arabic (101) layout or an easy phonetic layout where `s` gives س and `b` gives ب. Add harakat, switch digits to ٠١٢, then copy, search or share the text.

**Live demo:** https://itsmefaijas.github.io/virtual-arabic-keyboard/

## Features

- On-screen keyboard with the Latin key under each Arabic letter, Shift layer for harakat and punctuation
- Physical typing in two layouts: standard Arabic (101) by key position, or phonetic by letter sound
- Harakat row (fatha, kasra, damma, sukun, shadda, tanween, tatweel)
- Arabic-Indic digits option, adjustable text size, right-to-left text box
- Word suggestions as you type (greetings, everyday words, Gulf cities) and a bar of quick phrases such as السلام عليكم and إن شاء الله
- Fix text typed with the wrong keyboard: `hgsghl ugd;l` becomes السلام عليكم, and back again
- Remove harakat, switch digits between ٠١٢ and 012, for the whole text or a selection
- A rough Latin reading under the text, read aloud with your device's Arabic voice
- Undo and redo (Ctrl+Z), keys light up as you type, saved snippets for text you use often, download as .txt
- Copy, share on WhatsApp, search Google; text and settings remembered in your browser

## Phonetic layout

`a ا · b ب · t ت · T ط · v ث · j ج · H ح · x خ · d د · V ذ · r ر · z ز · s س · c ش · S ص · D ض · Z ظ · e ع · g غ · f ف · q ق · k ك · l ل · m م · n ن · h ه · w و · y ي · Y ى · o ة · u ء`

## Use the layouts

```js
const KB = require('./kb.js');
KB.mapKey('standard', 'KeyH', 'h', false); // 'ا'
KB.mapKey('phonetic', '', 's', false);     // 'س'
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
