// The picture people share: their own surviving kites, spelling their own number.
import { DESIGNS, drawKite } from './kites.js';
import { glyphPoints } from './glyph.js';
import { buildRoofs, drawPeople } from './roofs.js';

const W = 1080, H = 1350;
const CREAM = '#fff4dd', HALDI = '#f7b718';

export async function makeCard({ left, resolution, t, site }) {
  const v = document.createElement('canvas');
  v.width = W;
  v.height = H;
  const c = v.getContext('2d');
  await document.fonts.ready;

  const sky = c.createLinearGradient(0, 0, 0, H * 0.82);
  sky.addColorStop(0, '#142148');
  sky.addColorStop(0.55, '#57466f');
  sky.addColorStop(1, '#f29a5e');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const roofs = buildRoofs(W, H);
  c.fillStyle = '#b0705a';
  c.fill(roofs.far);
  c.fillStyle = '#5a3b48';
  c.fill(roofs.mid);

  kites(c, left, roofs.hand);

  c.fillStyle = '#1d1430';
  c.fill(roofs.near);
  drawPeople(c, roofs.figure, '#140d24');

  const write = (text, x, y, { size, weight = 600, color = CREAM, align = 'left', most = W - 160 }) => {
    c.textAlign = align;
    c.fillStyle = color;
    const font = (s) => {
      c.font = `${weight} ${s}px "Anek Latin", "Anek Devanagari", ${getComputedStyle(document.documentElement).fontFamily}`;
    };
    font(size);
    font(Math.min(size, size * most / c.measureText(text).width)); // long lines get smaller, never cut
    c.fillText(text, x, y);
  };
  write('हज़ार पतंग', 80, 132, { size: 76, weight: 800 });
  write('Hazaar Patang', W - 80, 130, { size: 38, color: HALDI, align: 'right' });
  write(t('cardLine'), 80, 806, { size: 62, weight: 700 });
  if (resolution) write(resolution, 80, 868, { size: 40, weight: 500 });
  write(`${t('cardFoot')}: ${site}`, 80, H - 64, { size: 42 });
  return new Promise((done) => v.toBlob(done, 'image/png'));
}

function kites(c, left, hand) {
  const points = glyphPoints(String(left), Math.max(24, left), { x: 80, y: 196, w: W - 160, h: 510 });
  c.strokeStyle = 'rgba(255,236,204,.24)';
  c.lineWidth = 1.4;
  c.beginPath();
  for (const p of points) {
    c.moveTo(hand.x, hand.y);
    c.quadraticCurveTo((hand.x + p.x) / 2, (hand.y + p.y) / 2 + 40, p.x, p.y);
  }
  c.stroke();
  points.forEach((p, i) => {
    c.save();
    c.translate(p.x, p.y);
    c.rotate((i * 37 % 11 - 5) * 0.03 + (p.x - hand.x) * 0.0004);
    drawKite(c, DESIGNS[i * 5 % DESIGNS.length], Math.min(90, p.cell * 1.5));
    c.restore();
  });
}
