/** Width and height from a WebP header, so pages don't jump as pictures load. */
export function webpSize(b: Buffer): { w: number; h: number } {
  const kind = b.toString('latin1', 12, 16);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') throw new Error('Not a WebP file.');
  if (kind === 'VP8X') return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
  if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  const n = b.readUInt32LE(21);
  return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 };
}
