// Where everything goes in the "money in, money out" picture. Ribbons start spread out, each with room for its label, and meet in one solid bar in the middle.
// No drawing here: just heights, so it can be tested. All sizes are in pixels.

// values: what each ribbon carries. perUnit: pixels for each unit of value. slot: the least height a label needs. gap: space between slots.
function stack(values, perUnit, slot, gap) {
  let y = 0;
  const nodes = values.map((v) => {
    const h = Math.max(1.5, v * perUnit);
    const room = Math.max(h, slot);
    const node = { y: y + (room - h) / 2, h };
    y += room + gap;
    return node;
  });
  return { nodes, height: y - gap };
}

export function flowLayout(inValues, outValues, { solid, slot, gap }) {
  const total = Math.max(inValues.reduce((a, b) => a + b, 0), outValues.reduce((a, b) => a + b, 0));
  const perUnit = solid / total; // the middle bar is `solid` pixels tall
  const left = stack(inValues, perUnit, slot, gap);
  const right = stack(outValues, perUnit, slot, gap);
  const height = Math.ceil(Math.max(left.height, right.height, solid));
  const centred = (side) => side.nodes.map((n) => ({ ...n, y: n.y + (height - side.height) / 2 }));
  const middle = (values) => { let y = (height - values.reduce((a, b) => a + b, 0) * perUnit) / 2; return values.map((v) => { const at = y; y += v * perUnit; return at; }); };
  const inMid = middle(inValues), outMid = middle(outValues);
  return {
    height,
    perUnit,
    left: centred(left).map((n, i) => ({ ...n, mid: inMid[i] })),
    right: centred(right).map((n, i) => ({ ...n, mid: outMid[i] })),
  };
}

// The outline of a ribbon from (x0, y0) to (x1, y1), h tall, with its bends half way across.
export function ribbon(x0, y0, x1, y1, h) {
  const m = (x0 + x1) / 2;
  return `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}V${y1 + h}C${m} ${y1 + h} ${m} ${y0 + h} ${x0} ${y0 + h}Z`;
}
export function lane(x0, y0, x1, y1) {
  const m = (x0 + x1) / 2;
  return `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`;
}

// One amount, three ways: in billions, as pence out of every pound, or as a share for each household. `total` is everything, in billions, and `household` what that
// total comes to for each household, in pounds.
export function inUnit(unit, amountBn, { total, household }) {
  if (unit === "pence") {
    const p = (amountBn / total) * 100;
    return `${p < 10 ? p.toFixed(1) : Math.round(p)}p`;
  }
  if (unit === "household") {
    const pounds = (amountBn / total) * household;
    return `£${(Math.round(pounds / 100) * 100).toLocaleString("en-GB")}`;
  }
  return `£${amountBn.toLocaleString("en-GB")}bn`;
}
