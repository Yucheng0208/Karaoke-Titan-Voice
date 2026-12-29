'use strict';
// QR codes with the app's logo in the middle. The code carries enough spare
// data (level H, 30%) to be read around it.
const path = require('node:path');
const { nativeImage } = require('electron');
const QRCode = require('qrcode');

const SIZE = 480;

// The logo on a white tile, as raw pixels.
function logoTile(side) {
  const inner = Math.round(side * 0.86), edge = Math.floor((side - inner) / 2);
  const image = nativeImage.createFromPath(path.join(__dirname, '../ui/logo.png')).resize({ width: inner, height: inner, quality: 'best' });
  const from = image.toBitmap(), tile = Buffer.alloc(side * side * 4, 255);
  for (let y = 0; y < inner; y++) {
    for (let x = 0; x < inner; x++) {
      const a = (y * inner + x) * 4, b = ((y + edge) * side + x + edge) * 4;
      for (let c = 0; c < 3; c++) tile[b + c] = Math.min(255, from[a + c] + 255 - from[a + 3]); // premultiplied, onto white
    }
  }
  return tile;
}

async function qrImage(url) {
  const { size } = QRCode.create(url, { errorCorrectionLevel: 'H' }).modules;
  const scale = Math.floor(SIZE / (size + 4)); // pixels per square
  const code = nativeImage.createFromDataURL(await QRCode.toDataURL(url, { margin: 2, scale, errorCorrectionLevel: 'H' }));
  const { width } = code.getSize(), pixels = code.toBitmap();
  const side = (Math.floor(size * 0.11) * 2 + 1) * scale; // whole squares, about a twentieth of the code
  const logo = logoTile(side), at = (width - side) / 2;
  for (let y = 0; y < side; y++) logo.copy(pixels, ((y + at) * width + at) * 4, y * side * 4, (y + 1) * side * 4);
  return nativeImage.createFromBitmap(pixels, { width, height: width }).toDataURL();
}

module.exports = { qrImage };
