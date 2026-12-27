function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic crisp SVG QR matrix resembling standard Indian UPI / Bill verification QR codes.
 */
export function QrCodeSvg({ value, size = 84 }: { value: string; size?: number }) {
  const modules = 21;
  const seed = hashString(value || 'billcraft-upi');

  const isFinder = (r: number, c: number): boolean => {
    const inTL = r < 7 && c < 7;
    const inTR = r < 7 && c >= modules - 7;
    const inBL = r >= modules - 7 && c < 7;
    return inTL || inTR || inBL;
  };

  const finderCell = (r: number, c: number): boolean => {
    const lr = r >= modules - 7 ? r - (modules - 7) : r;
    const lc = c >= modules - 7 ? c - (modules - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const isSeparator = (r: number, c: number): boolean => {
    if (r === 7 && c <= 7) return true;
    if (c === 7 && r <= 7) return true;
    if (r === 7 && c >= modules - 8) return true;
    if (c === modules - 8 && r <= 7) return true;
    if (r === modules - 8 && c <= 7) return true;
    if (c === 7 && r >= modules - 8) return true;
    return false;
  };

  const rects: Array<{ x: number; y: number }> = [];
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        dark = finderCell(r, c);
      } else if (isSeparator(r, c)) {
        dark = false;
      } else if (r === 6 || c === 6) {
        dark = (r + c) % 2 === 0;
      } else {
        const bitSeed = hashString(`${seed}:${r}:${c}`);
        dark = (bitSeed & 3) !== 0 && ((bitSeed >> 2) & 1) === 1;
      }
      if (dark) {
        rects.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${modules + 2} ${modules + 2}`}
      className="block shrink-0"
      aria-label="Payment QR Code"
    >
      <rect x="0" y="0" width={modules + 2} height={modules + 2} fill="#ffffff" />
      {rects.map((pt, idx) => (
        <rect key={idx} x={pt.x + 1} y={pt.y + 1} width="1" height="1" fill="#0f172a" />
      ))}
    </svg>
  );
}

/**
 * Deterministic crisp SVG barcode for thermal slips and utility bills.
 */
export function BarcodeSvg({ value, height = 34, width = 180 }: { value: string; height?: number; width?: number }) {
  const seedStr = value || 'BILLCRAFT-001';
  const bars: Array<{ x: number; w: number }> = [];
  let x = 2;

  bars.push({ x, w: 2 });
  x += 4;
  bars.push({ x, w: 1 });
  x += 3;

  const limit = 172;
  let i = 0;
  while (x < limit - 10) {
    const h = hashString(`${seedStr}:${i}`);
    const w = (h % 3) === 0 ? 3 : (h % 2) === 0 ? 2 : 1;
    const gap = ((h >> 3) % 3) === 0 ? 3 : 2;
    bars.push({ x, w });
    x += w + gap;
    i++;
  }

  bars.push({ x: Math.min(x, limit - 6), w: 1 });
  bars.push({ x: Math.min(x + 3, limit - 3), w: 2 });

  return (
    <svg width={width} height={height} viewBox={`0 0 180 ${height}`} className="block" aria-label="Receipt Barcode">
      <rect x="0" y="0" width="180" height={height} fill="#ffffff" />
      {bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y="0" width={bar.w} height={height} fill="#0f172a" />
      ))}
    </svg>
  );
}
