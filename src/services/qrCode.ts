// Pure TypeScript QR Code Encoder (Version 4, Error Correction L, Byte Mode, Mask 0)
// Supports up to 78 UTF-8/ASCII bytes cleanly for appliance tags & E-WATT share URLs.

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecLen: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const buf = [...data, ...new Array(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = buf[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        buf[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return buf.slice(data.length);
}

export function generateQrMatrix(text: string): boolean[][] {
  const SIZE = 33; // Version 4
  const DATA_CODEWORDS = 80;
  const EC_CODEWORDS = 20;

  const encoder = new TextEncoder();
  const rawBytes = Array.from(encoder.encode(text)).slice(0, 78);

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  // Byte mode indicator (0100) + 8-bit length
  pushBits(0b0100, 4);
  pushBits(rawBytes.length, 8);
  for (const b of rawBytes) pushBits(b, 8);
  pushBits(0, Math.min(4, DATA_CODEWORDS * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const dataWords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let w = 0;
    for (let j = 0; j < 8; j++) w = (w << 1) | bits[i + j];
    dataWords.push(w);
  }
  let padIdx = 0;
  while (dataWords.length < DATA_CODEWORDS) {
    dataWords.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }

  const ecWords = rsComputeEc(dataWords, EC_CODEWORDS);
  const fullWords = [...dataWords, ...ecWords];
  const fullBits: number[] = [];
  for (const w of fullWords) {
    for (let i = 7; i >= 0; i--) fullBits.push((w >> i) & 1);
  }
  // Version 4 requires 7 remainder zero bits
  for (let i = 0; i < 7; i++) fullBits.push(0);

  const grid: number[][] = Array.from({ length: SIZE }, () => new Array(SIZE).fill(-1));
  const reserved: boolean[][] = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));

  const setModule = (r: number, c: number, dark: boolean, lock = true) => {
    if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) return;
    grid[r][c] = dark ? 1 : 0;
    if (lock) reserved[r][c] = true;
  };

  const placeFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
        const inBorder = r === -1 || r === 7 || c === -1 || c === 7;
        const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setModule(rr, cc, !inBorder && (inOuter || inInner));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, SIZE - 7);
  placeFinder(SIZE - 7, 0);

  // Alignment pattern at (26, 26) for Version 4
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      setModule(26 + r, 26 + c, dark);
    }
  }

  // Timing patterns
  for (let i = 8; i < SIZE - 8; i++) {
    if (!reserved[6][i]) setModule(6, i, i % 2 === 0);
    if (!reserved[i][6]) setModule(i, 6, i % 2 === 0);
  }

  // Dark module
  setModule(SIZE - 8, 8, true);

  // Format information (EC=L, Mask=0 -> 111011111000100)
  const fmt = '111011111000100';
  const fmtCoordsA: Array<[number, number]> = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const fmtCoordsB: Array<[number, number]> = [
    [SIZE - 1, 8], [SIZE - 2, 8], [SIZE - 3, 8], [SIZE - 4, 8], [SIZE - 5, 8], [SIZE - 6, 8], [SIZE - 7, 8],
    [8, SIZE - 8], [8, SIZE - 7], [8, SIZE - 6], [8, SIZE - 5], [8, SIZE - 4], [8, SIZE - 3], [8, SIZE - 2], [8, SIZE - 1],
  ];
  for (let i = 0; i < 15; i++) {
    const bit = fmt[i] === '1';
    setModule(fmtCoordsA[i][0], fmtCoordsA[i][1], bit);
    setModule(fmtCoordsB[i][0], fmtCoordsB[i][1], bit);
  }

  // Data placement zigzag + Mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  let goingUp = true;
  for (let col = SIZE - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < SIZE; step++) {
      const r = goingUp ? SIZE - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (reserved[r][c]) continue;
        const rawBit = bitIdx < fullBits.length ? fullBits[bitIdx++] : 0;
        const masked = (r + c) % 2 === 0 ? rawBit ^ 1 : rawBit;
        grid[r][c] = masked;
      }
    }
    goingUp = !goingUp;
  }

  return grid.map((row) => row.map((v) => v === 1));
}
