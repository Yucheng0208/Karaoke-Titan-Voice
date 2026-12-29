'use strict';
// QR codes with the app's logo in the middle. The code carries enough spare
// data (level H, 30%) to be read around it.
const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');
const QRCode = require('qrcode');

const SIZE = 480;

// The logo on a white tile, made smaller by averaging.
function logoTile(side) {
  const logo = PNG.sync.read(fs.readFileSync(path.join(__dirname, '../ui/logo.png')));
  const inner = Math.round(side * 0.86), edge = Math.floor((side - inner) / 2), step = logo.width / inner;
  const tile = Buffer.alloc(side * side * 4, 255);
  for (let y = 0; y < inner; y++) {
    for (let x = 0; x < inner; x++) {
      const sum = [0, 0, 0];
      let n = 0;
      for (let v = Math.floor(y * step); v < Math.min(logo.height, (y + 1) * step); v++) {
        for (let u = Math.floor(x * step); u < Math.min(logo.width, (x + 1) * step); u++, n++) {
          const a = (v * logo.width + u) * 4, alpha = logo.data[a + 3] / 255;
          for (let c = 0; c < 3; c++) sum[c] += logo.data[a + c] * alpha + 255 * (1 - alpha);
        }
      }
      for (let c = 0; c < 3; c++) tile[((y + edge) * side + x + edge) * 4 + c] = Math.round(sum[c] / n);
    }
  }
  return tile;
}

async function qrImage(url) {
  const { size } = QRCode.create(url, { errorCorrectionLevel: 'H' }).modules;
  const scale = Math.floor(SIZE / (size + 4)); // pixels per square
  const code = PNG.sync.read(await QRCode.toBuffer(url, { margin: 2, scale, errorCorrectionLevel: 'H' }));
  const side = (Math.floor(size * 0.11) * 2 + 1) * scale; // whole squares, about a twentieth of the code
  const logo = logoTile(side), at = (code.width - side) / 2;
  for (let y = 0; y < side; y++) logo.copy(code.data, ((y + at) * code.width + at) * 4, y * side * 4, (y + 1) * side * 4);
  return `data:image/png;base64,${PNG.sync.write(code).toString('base64')}`;
}

module.exports = { qrImage };
