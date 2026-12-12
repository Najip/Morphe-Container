// A command sent to the KernelSU bridge must never call `exit`: it closes the root shell before the end marker.
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../module/webroot/app.js', 'utf8');
const bad = src.split('\n').filter((l) => /(exec|run)\(.*\bexit\b/.test(l) && !/'exit'/.test(l));
if (bad.length) { console.log('FAIL exit in a bridge command:\n' + bad.join('\n')); process.exit(1); }
console.log('ok   no exit in bridge commands');
