// The calendar pages on the front page's "Changing soon" cards. Each page is a real 3D sheet: held along the top, bent round a cone so the bottom corner leads and curls
// tighter than the rest (paper bends like that and never stretches), then swung up over the rings, where it comes away and fades. Lit so the flat page matches the HTML
// underneath, with a soft shadow on the page below. The date that stays is ordinary HTML, so nothing is swapped at the end. No WebGL, no animation: the date is simply there.
export const PAGE_MS = 1150;
export const GAP_MS = 340;
export const MARGIN = { left: 44, top: 104, right: 40, bottom: 24 };
export const HEAD = 32; // the height of the month band, shared with .soon-face in sooncard.css

const COLS = 26, ROWS = 30, RADIUS = 13, EYE = 380;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
// the corner is slow to lift, the sheet whips over, then eases out
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2) * 0.7 + t * 0.3;

// [how far through, half angle of the cone, how far the sheet has swung over, where the cone's tip sits (in page widths, past the right edge)]
const KEYS = [[0, 90, 0, 2.4], [0.16, 54, 3, 0.55], [0.34, 27, 17, 0.14], [0.55, 26, 62, 0.16], [0.76, 42, 112, 0.42], [1, 66, 156, 1.1]];

// smooth through the keys (Catmull-Rom), so the sheet never changes speed with a jerk
function along(t, column) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [a, b, c, d] = [KEYS[Math.max(0, i - 1)], KEYS[i], KEYS[i + 1], KEYS[Math.min(KEYS.length - 1, i + 2)]];
  const k = clamp((t - b[0]) / (c[0] - b[0]));
  const m1 = ((c[column] - a[column]) / (c[0] - a[0])) * (c[0] - b[0]), m2 = ((d[column] - b[column]) / (d[0] - b[0])) * (c[0] - b[0]);
  const k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * b[column] + (k3 - 2 * k2 + k) * m1 + (3 * k2 - 2 * k3) * c[column] + (k3 - k2) * m2;
}

export const shapeAt = (progress) => {
  const t = ease(clamp(progress));
  return { cone: (Math.min(90, along(t, 1)) * Math.PI) / 180, swing: (Math.max(0, along(t, 2)) * Math.PI) / 180, tip: Math.max(0.05, along(t, 3)) };
};

// Where the point of the page `u` across and `v` down ends up: x, y on the screen and z towards the reader, in page pixels.
export function place(u, v, width, height, { cone, swing, tip }) {
  const s = v * height; // distance from the binding
  const apex = -tip * width;
  const q = (1 - u) * width - apex; // distance along the binding from the cone's tip
  const R = Math.hypot(s, q);
  const sin = Math.sin(cone), r = R * sin;
  const turn = Math.asin(Math.min(1, s / R)) / sin;
  const down = r * Math.sin(turn);
  const rise = r * (1 - Math.cos(turn));
  const across = R + apex - rise * sin;
  const lift = rise * Math.cos(cone);
  return [width - across, down * Math.cos(swing) - lift * Math.sin(swing), down * Math.sin(swing) + lift * Math.cos(swing)];
}

const VERTEX = `
attribute vec3 p; attribute vec3 n; attribute vec2 uv;
uniform mediump vec2 size; uniform mediump float shadow; uniform vec2 margin, box, shift, jitter; uniform float spin;
varying vec3 vn; varying vec2 vuv; varying vec3 at;
void main() {
  vec3 q = p;
  // a page coming away turns a little about its own middle and drifts off
  vec2 mid = vec2(size.x * 0.5, q.y);
  float c = cos(spin), s = sin(spin);
  vec2 d = vec2(q.x - size.x * 0.5, q.y);
  q.xy = vec2(size.x * 0.5 + d.x * c - d.y * s, d.x * s + d.y * c) + shift;
  at = q; vn = n; vuv = uv;
  // the shadow is the same sheet laid flat on the page below, away from the light
  if (shadow > 0.0) { q.xy += vec2(0.32, 0.46) * max(q.z, 0.0) * 0.55 + jitter * (1.8 + max(q.z, 0.0) * 0.12); at = vec3(q.xy, max(q.z, 0.0)); q.z = 0.0; }
  float f = ${EYE}.0 / (${EYE}.0 - q.z);
  vec2 eye = vec2(size.x * 0.5, size.y * 0.3);
  vec2 screen = eye + (q.xy - eye) * f + margin;
  gl_Position = vec4(screen.x / box.x * 2.0 - 1.0, 1.0 - screen.y / box.y * 2.0, -q.z / 800.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D face; uniform mediump vec2 size; uniform mediump float shadow; uniform float fade;
varying vec3 vn; varying vec2 vuv; varying vec3 at;
void main() {
  if (shadow > 0.0) {
    // only where there is a page underneath to fall on, rounded corners and all
    vec2 corner = max(abs(at.xy - size * 0.5) - (size * 0.5 - ${RADIUS}.0), 0.0);
    if (length(corner) > ${RADIUS}.0) discard;
    float a = shadow * smoothstep(0.5, 9.0, at.z) * fade;
    gl_FragColor = vec4(0.07, 0.10, 0.17, 1.0) * a;
    return;
  }
  vec4 ink = texture2D(face, vuv);
  if (ink.a < 0.05) discard;
  vec3 light = normalize(vec3(-0.32, -0.46, 0.83));
  vec3 n = normalize(vn);
  if (!gl_FrontFacing) n = -n;
  // exactly 1 for a page lying flat, so nothing changes colour as it starts. The back stays bright: thin paper lets the light through
  float lit = gl_FrontFacing ? clamp(0.64 + 0.36 * dot(n, light) / light.z, 0.6, 1.07) : clamp(0.93 + 0.14 * dot(n, light), 0.82, 1.03);
  vec3 colour = ink.rgb / ink.a;
  // the back of the page is blank paper with the print faintly showing through
  if (!gl_FrontFacing) colour = mix(vec3(0.945, 0.952, 0.968), colour, 0.07);
  float a = ink.a * fade;
  gl_FragColor = vec4(colour * lit * a, a);
}`;

// the sheet's edges, for the triangles and their normals
const INDICES = (() => {
  const out = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const a = y * (COLS + 1) + x, b = a + 1, c = a + COLS + 1, d = c + 1;
    out.push(a, c, b, b, c, d);
  }
  return new Uint16Array(out);
})();

// position, normal and texture point for every corner of the mesh
export function mesh(width, height, shape, into = new Float32Array((COLS + 1) * (ROWS + 1) * 8)) {
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    const k = (y * (COLS + 1) + x) * 8;
    const [px, py, pz] = place(x / COLS, y / ROWS, width, height, shape);
    into[k] = px; into[k + 1] = py; into[k + 2] = pz;
    into[k + 6] = x / COLS; into[k + 7] = y / ROWS;
  }
  const at = (x, y, i) => into[(y * (COLS + 1) + x) * 8 + i];
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    const l = Math.max(0, x - 1), r = Math.min(COLS, x + 1), t = Math.max(0, y - 1), b = Math.min(ROWS, y + 1);
    const ax = at(r, y, 0) - at(l, y, 0), ay = at(r, y, 1) - at(l, y, 1), az = at(r, y, 2) - at(l, y, 2);
    const bx = at(x, b, 0) - at(x, t, 0), by = at(x, b, 1) - at(x, t, 1), bz = at(x, b, 2) - at(x, t, 2);
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const long = Math.hypot(nx, ny, nz) || 1;
    const k = (y * (COLS + 1) + x) * 8;
    into[k + 3] = nx / long; into[k + 4] = ny / long; into[k + 5] = nz / long;
  }
  return into;
}

// the front of a page, drawn to match the finished date in the HTML
function face(width, height, scale, { month, day, week }, colour) {
  const c = document.createElement("canvas");
  c.width = Math.round(width * scale);
  c.height = Math.round(height * scale);
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.beginPath();
  ctx.moveTo(RADIUS, 0);
  ctx.arcTo(width, 0, width, height, RADIUS);
  ctx.arcTo(width, height, 0, height, RADIUS);
  ctx.arcTo(0, height, 0, 0, RADIUS);
  ctx.arcTo(0, 0, width, 0, RADIUS);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const paper = ctx.createLinearGradient(0, HEAD, 0, height);
  paper.addColorStop(0.4, "#fff");
  paper.addColorStop(1, "#f1f3f9");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, width, HEAD);
  const shine = ctx.createLinearGradient(0, 0, 0, HEAD);
  shine.addColorStop(0, "rgba(255, 255, 255, 0.18)");
  shine.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, width, HEAD);
  // the two holes the rings pass through
  ctx.fillStyle = "rgba(10, 16, 30, 0.34)";
  for (const x of [25, width - 25]) { ctx.beginPath(); ctx.arc(x, 7.5, 3.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.font = '700 13px "Public Sans", system-ui, sans-serif';
  ctx.fillText(month, width / 2, 20.5);
  ctx.fillStyle = "#131a2b";
  ctx.font = '800 36px "Public Sans", system-ui, sans-serif';
  ctx.fillText(day, width / 2, week ? HEAD + 25.5 : HEAD + (height - HEAD) / 2 + 1);
  ctx.fillStyle = "#5b6478";
  ctx.font = '600 11px "Public Sans", system-ui, sans-serif';
  if (week) ctx.fillText(week, width / 2, HEAD + 50);
  ctx.restore();
  ctx.strokeStyle = "rgba(19, 26, 43, 0.14)";
  ctx.lineWidth = 1;
  ctx.stroke();
  return c;
}

function program(gl) {
  const made = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
}

// How one page of the stack looks `elapsed` ms after the first began to turn.
export function pageAt(elapsed, index) {
  const t = clamp((elapsed - index * GAP_MS) / PAGE_MS);
  const away = smooth(0.55, 1, t);
  return { t, fade: 1 - smooth(0.5, 0.78, t), shape: shapeAt(t), spin: -0.42 * away, shift: [30 * away, -4 * away + 22 * away * away] };
}

// Is the drawing done by the processor, with no graphics chip? Then each frame holds up the whole page.
export function inSoftware(gl) {
  const info = gl.getExtension?.("WEBGL_debug_renderer_info");
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

// Plays the pages of one calendar inside `host`. Returns a function that stops it. `onDone` runs once the last page has gone.
export function playPages(host, { pages, colour, start, onDone }) {
  const width = host.offsetWidth - MARGIN.left - MARGIN.right;
  const height = host.offsetHeight - MARGIN.top - MARGIN.bottom;
  if (width <= 0 || height <= 0) return () => {};
  const canvas = document.createElement("canvas");
  // drawn by the processor the turn would stutter and hold up the whole page, so there the date just shows
  const gl = canvas.getContext?.("webgl", { premultipliedAlpha: true, antialias: true, stencil: true, failIfMajorPerformanceCaveat: true });
  const made = gl && !inSoftware(gl) && program(gl);
  if (!made) { const skip = window.setTimeout(() => onDone?.(), 0); return () => window.clearTimeout(skip); }
  const scale = Math.min(4, Math.max(2, (window.devicePixelRatio || 1) * 1.5));
  canvas.width = Math.round(host.offsetWidth * scale);
  canvas.height = Math.round(host.offsetHeight * scale);
  canvas.style.cssText = "display:block;width:100%;height:100%";
  host.append(canvas);

  gl.useProgram(made);
  const uniform = Object.fromEntries(["size", "margin", "box", "shift", "spin", "shadow", "jitter", "fade", "face"].map((n) => [n, gl.getUniformLocation(made, n)]));
  gl.uniform2f(uniform.size, width, height);
  gl.uniform2f(uniform.margin, MARGIN.left, MARGIN.top);
  gl.uniform2f(uniform.box, host.offsetWidth, host.offsetHeight);
  const vertices = gl.createBuffer(), order = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, INDICES, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  [["p", 3, 0], ["n", 3, 12], ["uv", 2, 24]].forEach(([name, count, offset]) => {
    const where = gl.getAttribLocation(made, name);
    gl.enableVertexAttribArray(where);
    gl.vertexAttribPointer(where, count, gl.FLOAT, false, 32, offset);
  });
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let textures = [];
  const build = () => {
    textures.forEach((t) => gl.deleteTexture(t));
    textures = pages.map((page) => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, face(width, height, scale, page, colour));
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return texture;
    });
  };

  const data = mesh(width, height, shapeAt(0));
  // many faint copies of the shadow, spread on a spiral, make one soft edge
  const JITTER = Array.from({ length: 30 }, (_, i) => [Math.cos(i * 2.4) * Math.sqrt((i + 0.5) / 30), Math.sin(i * 2.4) * Math.sqrt((i + 0.5) / 30)]);
  const draw = (elapsed) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // bottom page first, so each page lies over the ones beneath it
    for (let i = pages.length - 1; i >= 0; i--) {
      const page = pageAt(elapsed, i);
      // gone, or hidden under a page that has not started to move
      if (page.t >= 1 || (i > 0 && page.t === 0 && elapsed - (i - 1) * GAP_MS <= 0)) continue;
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.bufferData(gl.ARRAY_BUFFER, mesh(width, height, page.shape, data), gl.DYNAMIC_DRAW);
      gl.uniform2f(uniform.shift, ...page.shift);
      gl.uniform1f(uniform.spin, page.spin);
      gl.uniform1f(uniform.fade, page.fade);
      if (page.t > 0) {
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.STENCIL_TEST);
        gl.uniform1f(uniform.shadow, 0.012);
        for (const [x, y] of JITTER) {
          // the stencil keeps a folded sheet from shading the same spot twice
          gl.clear(gl.STENCIL_BUFFER_BIT);
          gl.stencilFunc(gl.EQUAL, 0, 255);
          gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
          gl.uniform2f(uniform.jitter, x, y);
          gl.drawElements(gl.TRIANGLES, INDICES.length, gl.UNSIGNED_SHORT, 0);
        }
        gl.disable(gl.STENCIL_TEST);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uniform.shadow, 0);
      gl.drawElements(gl.TRIANGLES, INDICES.length, gl.UNSIGNED_SHORT, 0);
    }
  };

  let frame = 0, timer = 0, stopped = false, began = 0, last = 0, slow = 0;
  const total = (pages.length - 1) * GAP_MS + PAGE_MS;
  const tick = (now) => {
    began ||= now;
    const elapsed = now - began;
    draw(elapsed);
    // a device that cannot keep up gets the finished date instead of a stutter
    slow = last && now - last > 100 ? slow + 1 : 0;
    last = now;
    if (elapsed < total && slow < 3) frame = requestAnimationFrame(tick);
    else onDone?.();
  };
  build();
  draw(0);
  // drawn again if the page's own typeface arrives after the first frame
  document.fonts?.load('800 36px "Public Sans"').then(() => { if (!stopped && !began) { build(); draw(0); } }).catch(() => {});
  if (start !== null) timer = window.setTimeout(() => { frame = requestAnimationFrame(tick); }, start);
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
}
