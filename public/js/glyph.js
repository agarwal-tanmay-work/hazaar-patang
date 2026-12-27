// Spreads points evenly inside the shape of some text, so kites can spell it.

const WIDE = 340; // the text is measured on a small hidden canvas this wide

/** Every second pixel that lies inside the text, on a canvas of WIDE by high. */
function pixelsOf(text, weight, high) {
  const v = document.createElement('canvas');
  v.width = WIDE;
  v.height = high;
  const g = v.getContext('2d', { willReadFrequently: true });
  const font = (size) => `${weight} ${size}px "Anek Latin", "Anek Devanagari", sans-serif`;
  g.textAlign = 'center';

  let size = high * 1.18;
  g.font = font(size);
  let m = g.measureText(text);
  const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  size *= Math.min(1, WIDE * 0.96 / m.width, high * 0.97 / tall);
  g.font = font(size);
  m = g.measureText(text);
  g.fillText(text, WIDE / 2, (high + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);

  const { data } = g.getImageData(0, 0, WIDE, high);
  const inside = [];
  for (let y = 0; y < high; y += 2) {
    for (let x = 0; x < WIDE; x += 2) {
      if (data[(y * WIDE + x) * 4 + 3] > 120) inside.push([x, y]);
    }
  }
  return inside;
}

/** Each new point goes to the pixel that is farthest from all the points so far. */
function spread(pixels, count) {
  const far = new Float64Array(pixels.length).fill(1e9);
  const points = [];
  let next = Math.floor(pixels.length * 0.37);
  for (let i = 0; i < count; i++) {
    const [px, py] = pixels[next];
    points.push([px, py]);
    let best = -1;
    for (let j = 0; j < pixels.length; j++) {
      const d = (pixels[j][0] - px) ** 2 + (pixels[j][1] - py) ** 2;
      if (d < far[j]) far[j] = d;
      if (far[j] > best) {
        best = far[j];
        next = j;
      }
    }
  }
  return points;
}

const nearest = (points, x, y, skip = -1) => {
  let at = 0, least = 1e9;
  for (let i = 0; i < points.length; i++) {
    const d = (points[i][0] - x) ** 2 + (points[i][1] - y) ** 2;
    if (d < least && i !== skip) {
      least = d;
      at = i;
    }
  }
  return { at, gap: Math.sqrt(least) };
};

/** Each point moves to the middle of the pixels nearest to it. A few rounds of this even out the gaps. */
function settle(points, pixels) {
  const sum = points.map(() => [0, 0, 0]);
  for (const [x, y] of pixels) {
    const s = sum[nearest(points, x, y).at];
    s[0] += x;
    s[1] += y;
    s[2]++;
  }
  return points.map((p, i) => (sum[i][2] ? [sum[i][0] / sum[i][2], sum[i][1] / sum[i][2]] : p));
}

/** Returns count points inside rect. cell is the usual gap between neighbours, so a kite that size just touches the next. */
export function glyphPoints(text, count, rect) {
  const high = Math.max(60, Math.round(WIDE * rect.h / rect.w));
  const each = count / text.length; // few kites draw the number as a thin line, many fill a bold one
  const weight = each < 62 ? 200 : each < 110 ? 400 : each < 190 ? 600 : 800;
  const pixels = pixelsOf(text, weight, high);
  if (!pixels.length) return [];

  let points = spread(pixels, count);
  for (let round = 0; round < 5; round++) points = settle(points, pixels);
  const gaps = points.map(([x, y], i) => nearest(points, x, y, i).gap).sort((a, b) => a - b);
  const cell = gaps[Math.floor(gaps.length / 2)] * rect.w / WIDE;
  return points.map(([x, y]) => ({
    x: rect.x + x / WIDE * rect.w,
    y: rect.y + y / high * rect.h,
    cell,
  }));
}
