// The four lines a minister's pencil writes on Laws made by ministers (components/story/MinisterArt.jsx): where the ink runs, and where the pencil's tip is at any
// moment. The tip is read from the same line as the ink, so the two cannot drift apart.

export const INK = [{ x: 52, y: 53, length: 40 }, { x: 52, y: 62, length: 40 }, { x: 52, y: 71, length: 40 }, { x: 52, y: 80, length: 22 }];

// a gentle up and down, so that it reads as handwriting and not as ruled lines
const wobble = (i, along) => 1.3 * Math.sin(along * 1.05 + i) + 0.5 * Math.sin(along * 2.3 + 2 * i);
const point = (i, along) => [INK[i].x + along, INK[i].y + wobble(i, along)];

export function inkPath(i, upTo) {
  const end = Math.max(0, Math.min(INK[i].length, upTo));
  if (end === 0) return "M0 0";
  const steps = [];
  for (let along = 0; along < end; along += 1) steps.push(point(i, along));
  steps.push(point(i, end));
  return `M${steps.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`;
}

const [lastX, lastY] = point(3, INK[3].length);
export const WRITING_REST = `translate(${lastX.toFixed(2)} ${lastY.toFixed(2)})`;

// seconds: to write a long line, to lift to the next, and for the whole round
const WRITE = 0.6, LIFT = 0.16, ROUND = 3.9;

// At `seconds` into the writing: the tip's place, how much of each line is down, and how strongly the ink shows (it fades just before the page is begun again).
export function penAt(seconds) {
  let t = seconds % ROUND;
  const written = INK.map(() => 0);
  const fade = Math.max(0, Math.min(1, (ROUND - t) / 0.25));
  for (let i = 0; i < INK.length; i += 1) {
    const takes = (WRITE * INK[i].length) / INK[0].length;
    if (t < takes) {
      written[i] = (t / takes) * INK[i].length;
      const [x, y] = point(i, written[i]);
      return { x, y, written, fade };
    }
    written[i] = INK[i].length;
    t -= takes;
    if (i < INK.length - 1) {
      if (t < LIFT) {
        const k = t / LIFT;
        const [x1, y1] = point(i, INK[i].length), [x2, y2] = point(i + 1, 0);
        return { x: x1 + (x2 - x1) * k, y: y1 + (y2 - y1) * k - 3 * Math.sin(Math.PI * k), written, fade };
      }
      t -= LIFT;
    }
  }
  return { x: lastX, y: lastY, written, fade };
}
