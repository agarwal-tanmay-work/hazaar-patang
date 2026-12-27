// Indian fighter kites, drawn the way they are made: one sheet of tissue, a straight spine, a bent bow, a small tail.
const RANI = '#d81e6b';
const HALDI = '#f7b718';
const TOTA = '#2f9e44';
const MOR = '#0f8b8d';
const JAMUN = '#5b3fa0';
const LAAL = '#e4432b';
const KAGAZ = '#fbf4e4';
const KAJAL = '#2a1a2e';
const NEEL = '#2b6cb8';
export const DESIGNS = [
  { a: RANI, b: HALDI, p: 'halves' },
  { a: MOR, b: KAGAZ, p: 'moon' },
  { a: HALDI, b: RANI, p: 'eyes' },
  { a: KAGAZ, b: LAAL, p: 'band' },
  { a: TOTA, b: HALDI, p: 'quarters' },
  { a: JAMUN, b: HALDI, p: 'moon' },
  { a: LAAL, b: KAGAZ, p: 'halves' },
  { a: KAGAZ, b: MOR, p: 'eyes' },
  { a: NEEL, b: KAGAZ, p: 'band' },
  { a: HALDI, b: TOTA, p: 'top' },
  { a: RANI, b: KAGAZ, p: 'top' },
  { a: MOR, b: HALDI, p: 'quarters' },
];
export const MINE = { a: RANI, b: HALDI, p: 'moon' };
// Every caller flies their own paper, and every one of them has eyes.
export const RIVALS = {
  other: { a: KAJAL, b: LAAL, p: 'eyes' },
  cold: { a: '#6f8fc9', b: '#f3e9d6', p: 'quilt' },
  sankranti: { a: TOTA, b: KAGAZ, p: 'eyes' },
  latework: { a: '#56606f', b: '#d5dde4', p: 'eyes' },
  wedding: { a: '#a01533', b: HALDI, p: 'gota' },
  yearend: { a: '#3a4350', b: '#7fe0d0', p: 'eyes' },
  holi: { a: '#ff5fa2', b: '#ffe14d', p: 'gota' },
  cricket: { a: '#1b4f8f', b: '#ffb03a', p: 'eyes' },
  heat: { a: '#e8862e', b: '#fff0c9', p: 'eyes' },
  trip: { a: '#d98a2b', b: '#7a2f1c', p: 'gota' },
  rain: { a: '#5c7f95', b: '#dcebf0', p: 'drops' },
  fever: { a: '#7a5c48', b: '#f0dfc6', p: 'quilt' },
  festive: { a: '#e4432b', b: '#ffd05a', p: 'gota' },
  diwali: { a: '#dfe3e6', b: '#8b94a0', p: 'katli' },
  wedding2: { a: '#5a1d5e', b: HALDI, p: 'gota' },
  parties: { a: '#1c1f4a', b: '#ff8ac0', p: 'eyes' },
  tomorrow: { a: '#17142b', b: '#b9b3d9', p: 'eyes' },
};

function sheet(c, s) {
  const h = s / 2, w = s * 0.5;
  c.beginPath();
  c.moveTo(0, -h);
  c.quadraticCurveTo(w * 0.62, -h * 0.56, w, -h * 0.06);
  c.lineTo(0, h);
  c.lineTo(-w, -h * 0.06);
  c.quadraticCurveTo(-w * 0.62, -h * 0.56, 0, -h);
  c.closePath();
}

/** Draws a kite centred on 0,0 with the given height. */
export function drawKite(c, d, s, { sticks = true } = {}) {
  const h = s / 2, w = s / 2;
  c.save();
  c.lineJoin = 'round';
  c.fillStyle = d.b;
  c.beginPath();
  c.moveTo(0, h * 0.8);
  c.lineTo(s * 0.13, h * 1.3);
  c.lineTo(-s * 0.13, h * 1.3);
  c.closePath();
  c.fill();
  sheet(c, s);
  c.fillStyle = d.a;
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = d.b;
  if (d.p === 'halves') {
    c.fillRect(0, -h, w, s);
  } else if (d.p === 'top') {
    c.beginPath();
    c.moveTo(-w, -h);
    c.lineTo(w, -h);
    c.lineTo(w, -h * 0.06);
    c.lineTo(-w, -h * 0.06);
    c.fill();
  } else if (d.p === 'quarters') {
    c.fillRect(0, -h, w, h * 0.94);
    c.fillRect(-w, -h * 0.06, w, s);
  } else if (d.p === 'moon') {
    c.beginPath();
    c.arc(0, -h * 0.08, s * 0.17, 0, 7);
    c.fill();
  } else if (d.p === 'eyes') {
    for (const x of [-1, 1]) {
      c.beginPath();
      c.arc(x * s * 0.17, -h * 0.14, s * 0.085, 0, 7);
      c.fill();
    }
  } else if (d.p === 'quilt' || d.p === 'katli' || d.p === 'drops' || d.p === 'gota') {
    const step = s * (d.p === 'katli' ? 0.17 : 0.145);
    c.globalAlpha = 0.5;
    c.strokeStyle = d.b;
    c.lineWidth = s * 0.012;
    if (d.p === 'quilt') {
      c.beginPath();
      for (let i = -7; i < 8; i++) {
        c.moveTo(i * step - s, -s);
        c.lineTo(i * step + s, s);
        c.moveTo(i * step + s, -s);
        c.lineTo(i * step - s, s);
      }
      c.stroke();
    }
    if (d.p === 'katli') {
      for (let y = -4; y < 5; y++) {
        for (let x = -4; x < 5; x++) {
          const cx = (x + y % 2 / 2) * step, cy = y * step * 0.8;
          c.beginPath();
          c.moveTo(cx, cy - step * 0.32);
          c.lineTo(cx + step * 0.36, cy);
          c.lineTo(cx, cy + step * 0.32);
          c.lineTo(cx - step * 0.36, cy);
          c.fill();
        }
      }
    }
    if (d.p === 'drops') {
      for (let i = 0; i < 26; i++) {
        const x = (i * 0.618 % 1 - 0.5) * s, y = (i * 0.381 % 1 - 0.5) * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - s * 0.02, y + s * 0.07);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    if (d.p === 'gota') {
      c.lineWidth = s * 0.05;
      c.save();
      c.scale(0.86, 0.86);
      sheet(c, s);
      c.stroke();
      c.restore();
    }
    c.fillStyle = d.p === 'gota' ? d.b : KAJAL;
    for (const x of [-1, 1]) {
      c.beginPath();
      c.arc(x * s * 0.15, -h * 0.12, s * 0.07, 0, 7);
      c.fill();
    }
  } else if (d.p === 'band') {
    c.beginPath();
    c.moveTo(-w, -h * 0.02);
    c.lineTo(0, h * 0.42);
    c.lineTo(w, -h * 0.02);
    c.lineTo(w, h * 0.3);
    c.lineTo(0, h * 0.86);
    c.lineTo(-w, h * 0.3);
    c.fill();
  }

  // Tissue over a bow is never flat: the left side catches the light and the lower right falls into shade.
  const face = (pts, tone) => {
    c.fillStyle = tone;
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.fill();
  };

  const mid = [0, -h * 0.06];
  face([[0, -h], [-w, -h], [-w, -h * 0.06], mid], 'rgba(255,255,255,.2)');
  face([[w, -h * 0.06], [w, h], [0, h], mid], 'rgba(48,10,46,.17)');
  face([[-w, -h * 0.06], [-w, h], [0, h], mid], 'rgba(48,10,46,.06)');
  c.restore();
  if (sticks) {
    c.strokeStyle = 'rgba(52,28,20,.62)';
    c.lineWidth = Math.max(0.6, s * 0.018);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -h);
    c.lineTo(0, h);
    c.moveTo(-w, -h * 0.06);
    c.quadraticCurveTo(0, -h * 1.02, w, -h * 0.06);
    c.stroke();
  }
  c.restore();
}

/** One small picture per design, so a thousand kites cost a thousand image copies and nothing more. */
export function makeSprites(px) {
  const size = Math.ceil(px * 1.5);
  return {
    size,
    scale: 1.5,
    list: DESIGNS.map((d) => {
      const v = document.createElement('canvas');
      v.width = v.height = size;
      const c = v.getContext('2d');
      c.translate(size / 2, size / 2 - px * 0.08);
      drawKite(c, d, px, { sticks: px > 16 });
      return v;
    }),
  };
}
