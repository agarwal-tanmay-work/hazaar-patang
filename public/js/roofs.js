// The rooftops, built once per screen size as plain paths so they can take the colour of any sky.
const rnd = (seed) => () => {
  seed = seed * 1664525 + 1013904223 >>> 0;
  return seed / 4294967296;
};

function tank(p, x, y, s) {
  p.rect(x - s * 0.36, y - s * 0.22, s * 0.05, s * 0.22);
  p.rect(x + s * 0.31, y - s * 0.22, s * 0.05, s * 0.22);
  p.roundRect(x - s * 0.4, y - s * 0.92, s * 0.8, s * 0.7, s * 0.09);
  p.roundRect(x - s * 0.17, y - s * 1.02, s * 0.34, s * 0.14, s * 0.05);
}

function antenna(p, x, y, s) {
  const t = s * 0.035;
  p.rect(x - t / 2, y - s * 1.5, t, s * 1.5);
  for (let i = 0; i < 5; i++) {
    p.rect(x - s * (0.34 - i * 0.045), y - s * (1.46 - i * 0.15), s * (0.68 - i * 0.09), t);
  }
}

function dish(p, x, y, s) {
  p.rect(x - s * 0.02, y - s * 0.4, s * 0.05, s * 0.4);
  p.moveTo(x + s * 0.3, y - s * 0.74);
  p.ellipse(x + s * 0.04, y - s * 0.5, s * 0.36, s * 0.15, -0.75, 0, Math.PI * 2);
}

export function buildRoofs(w, h) {
  const small = w < 700;
  const unit = Math.max(38, Math.min(74, w * 0.052));
  const base = h * (small ? 0.72 : 0.84);
  const windows = new Path2D(), lamps = [];

  const layer = (seed, top, spread, bw) => {
    const r = rnd(seed), p = new Path2D(), tops = [];
    let x = -bw * r();
    while (x < w + bw) {
      const b = bw * (0.7 + r() * 0.9), y = top + (r() - 0.5) * spread;
      p.rect(x, y, b + 1, h - y + 4);
      tops.push([x, x + b, y]);
      const room = r();
      if (room > 0.55) {
        const rw = b * 0.34, rx = x + b * (0.1 + r() * 0.45);
        p.rect(rx, y - unit * 0.5, rw, unit * 0.52);
        if (r() > 0.4) tank(p, rx + rw / 2, y - unit * 0.48, unit * 0.62);
      } else if (room > 0.3) {
        tank(p, x + b * (0.25 + r() * 0.5), y, unit * 0.7);
      }
      if (r() > 0.62) antenna(p, x + b * (0.15 + r() * 0.7), y, unit * 0.62);
      if (r() > 0.72) dish(p, x + b * (0.15 + r() * 0.7), y, unit * 0.6);
      for (let i = 0; i < 9; i++) {
        if (r() > 0.62) {
          windows.rect(
            x + b * 0.12 + i % 3 * b * 0.28,
            y + unit * (0.34 + Math.floor(i / 3) * 0.62),
            unit * 0.15,
            unit * 0.24,
          );
        }
      }
      x += b;
    }
    return { p, tops };
  };

  const far = layer(11, base + unit * 0.1, unit * 1.5, unit * 2.5);
  const mid = layer(29, base + unit * 1.0, unit * 1.2, unit * 3.4);

  // Our own terrace, with a parapet, washing on a line, and two people: one flies, one holds the spool.
  const near = new Path2D();
  const y0 = base + unit * 1.9;
  const cx = small ? w * 0.5 : w * 0.64;
  const tw = Math.min(w * 1.1, unit * 13);
  const x0 = cx - tw / 2;
  near.rect(x0, y0, tw, h - y0 + 6);
  for (let x = x0; x < x0 + tw; x += unit * 0.52) {
    near.rect(x, y0 - unit * 0.3, unit * 0.3, unit * 0.32);
  }
  near.rect(x0, y0 - unit * 0.4, tw, unit * 0.12);
  tank(near, x0 + tw * 0.12, y0 - unit * 0.38, unit * 1.2);
  antenna(near, x0 + tw * 0.88, y0 - unit * 0.38, unit * 1.05);
  const cloth = [];
  const lx = x0 + tw * 0.68, ly = y0 - unit * 1.5, lw = tw * 0.17;
  near.rect(lx, ly, unit * 0.05, unit * 1.2);
  near.rect(lx + lw, ly, unit * 0.05, unit * 1.2);
  for (let i = 0; i < 4; i++) {
    cloth.push([
      lx + lw * (0.1 + i * 0.23),
      ly + unit * (0.07 + Math.sin((i + 0.5) / 4 * Math.PI) * 0.1),
      unit * (i % 2 ? 0.3 : 0.4),
      unit * (i % 2 ? 0.62 : 0.42),
    ]);
  }
  for (let x = x0; x < x0 + tw; x += unit * 0.36) lamps.push([x, y0 - unit * 0.44]);
  for (const [a, b, y] of mid.tops) {
    for (let x = a; x < b; x += unit * 0.4) lamps.push([x, y - 2]);
  }

  const s = unit * 2.1 / 100, fx = cx - unit * 0.3, fy = y0 - unit * 0.28;

  const roofAt = (x) => {
    for (const [a, b, y] of mid.tops) {
      if (x >= a && x < b) return y;
    }
    return base + unit;
  };

  return {
    far: far.p,
    mid: mid.p,
    near,
    windows,
    lamps,
    cloth,
    line: [lx, ly, lw],
    unit,
    base,
    y0,
    figure: { x: fx, y: fy, s },
    hand: { x: fx + 33 * s, y: fy - 104 * s },
    roofAt: (x) => x > x0 && x < x0 + tw ? y0 - unit * 0.36 : roofAt(x),
  };
}

const limb = (c, pts, w) => {
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
  c.stroke();
};

/** Two people on the roof. The origin is the flyer's feet and the figure is about 100 units tall. */
export function drawPeople(c, { x, y, s }, ink, lean = 0) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = c.strokeStyle = ink;
  c.lineCap = c.lineJoin = 'round';
  c.save();
  c.rotate(-0.05 + lean * 0.06);
  limb(c, [[-5, -40], [-9, -20], [-12, 0]], 7.5);
  limb(c, [[4, -40], [9, -21], [8, 0]], 7.5);
  c.beginPath();
  c.moveTo(-9, -80);
  c.quadraticCurveTo(1, -85, 10, -79);
  c.quadraticCurveTo(12, -56, 15, -32);
  c.quadraticCurveTo(1, -27, -15, -33);
  c.quadraticCurveTo(-11, -56, -9, -80);
  c.fill();
  c.beginPath();
  c.arc(4, -93, 8, 0, 7);
  c.fill();
  c.beginPath();
  c.arc(-3, -97, 4.4, 0, 7);
  c.fill();
  limb(c, [[8, -77], [21, -86], [33, -104]], 5.2);
  limb(c, [[-6, -76], [9, -70], [24, -84]], 5.2);
  c.restore();
  c.save();
  c.translate(-47, 0);
  limb(c, [[-4, -36], [-6, -18], [-8, 0]], 7);
  limb(c, [[4, -36], [6, -18], [5, 0]], 7);
  c.beginPath();
  c.moveTo(-9, -70);
  c.quadraticCurveTo(0, -75, 9, -70);
  c.lineTo(11, -30);
  c.quadraticCurveTo(0, -26, -12, -30);
  c.closePath();
  c.fill();
  c.beginPath();
  c.arc(1, -83, 7.6, 0, 7);
  c.fill();
  limb(c, [[6, -66], [13, -53], [25, -55]], 5);
  limb(c, [[-5, -66], [6, -48], [22, -47]], 5);
  limb(c, [[16, -51], [40, -51]], 2.6);
  c.beginPath();
  c.roundRect(22, -58, 13, 14, 3);
  c.fill();
  c.restore();
  c.restore();
}
