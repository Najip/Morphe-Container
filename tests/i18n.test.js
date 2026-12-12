// Every language has every key, and the {placeholders} match English.
const I = require('../module/webroot/i18n.js');
let fail = 0;
const keys = Object.keys(I.I18N.en);
for (const l of I.SUPPORTED) {
  for (const k of keys) {
    const s = I.I18N[l][k];
    if (s === undefined) { console.log(`FAIL ${l} missing ${k}`); fail = 1; continue; }
    const ph = (x) => (x.match(/\{\w+\}/g) || []).sort().join();
    if (ph(s) !== ph(I.I18N.en[k])) { console.log(`FAIL ${l} placeholders differ in ${k}`); fail = 1; }
  }
  for (const k of Object.keys(I.I18N[l])) if (!(k in I.I18N.en)) { console.log(`FAIL ${l} has unknown key ${k}`); fail = 1; }
}
if (!fail) console.log(`ok   ${I.SUPPORTED.join(', ')}: ${keys.length} keys each`);
process.exit(fail);
