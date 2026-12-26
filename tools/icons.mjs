// Minimalist document + legal seal icon for 50-State Deposit Return Law.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x2c4a3e;
  const paper = 0xf4f2ec;
  const fold = 0xd7d2c5;
  const seal = 0x8c3b2b;

  const docL = n * 0.25, docR = n * 0.75;
  const docT = n * 0.16, docB = n * 0.84;
  const foldSize = n * 0.14;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5, py = y + 0.5;
      let color = bg;
      if (px >= docL && px <= docR && py >= docT && py <= docB) {
        const inCornerCut = (px > docR - foldSize) && (py < docT + foldSize) && ((px - (docR - foldSize)) > (py - docT));
        const inFoldTri = (px >= docR - foldSize) && (py <= docT + foldSize) && !inCornerCut;
        if (!inCornerCut) {
          color = inFoldTri ? fold : paper;
          // Three clean horizontal document lines + subtle bottom-right seal square
          const line1 = py >= n * 0.36 && py <= n * 0.40 && px >= n * 0.33 && px <= n * 0.63;
          const line2 = py >= n * 0.47 && py <= n * 0.51 && px >= n * 0.33 && px <= n * 0.67;
          const line3 = py >= n * 0.58 && py <= n * 0.62 && px >= n * 0.33 && px <= n * 0.55;
          const inSeal = px >= n * 0.57 && px <= n * 0.68 && py >= n * 0.68 && py <= n * 0.77;
          if (line1 || line2 || line3) color = bg;
          if (inSeal) color = seal;
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
