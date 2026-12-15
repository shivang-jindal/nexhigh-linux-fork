/* Generate one professional SVG logo file per app (offline asset, no emoji). */
const fs = require('fs');
const path = require('path');
const I = require('../app/js/icons.js');

const OUT = path.join(__dirname, '..', 'app', 'icons');
fs.mkdirSync(OUT, { recursive: true });
let n = 0;
for (const id of Object.keys(I.M)) {
  fs.writeFileSync(path.join(OUT, id + '.svg'), I.svgFile(id), 'utf8');
  n++;
}
console.log('generated ' + n + ' professional SVG logos in app/icons/');
