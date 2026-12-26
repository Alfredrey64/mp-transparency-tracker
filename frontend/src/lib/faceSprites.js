// Faces for drawing on a canvas: each is loaded once and cut to a circle ahead of time, so a frame only has to copy it. `need` is how many device pixels across it is about to
// be drawn; the sharp 512-pixel copy is only fetched for faces drawn larger than the small one can fill, and the circle is only remade when it is asked to be bigger.
import { faceSources } from "./portrait";
import blank from "../data/blankPortraits.json";

const SMALL = 128;
// no circle is cut smaller than this, so a dot that grows as the picture is rearranged is never a tiny copy stretched while the sharper one is on its way
const FLOOR = 96;
// members Parliament has no photograph of: it sends the same grey outline for each, so their initials are drawn instead
const NO_PHOTO = new Set(blank);

export const stepSize = (need, natural) => Math.min(natural, 384, Math.max(32, Math.ceil(need / 32) * 32));

// What to write where a face would be: the person's surname or title name, without the "Lord" or "Baroness" that would otherwise give half the chamber the same first letter.
const TITLES = /^((the|rt hon|sir|dame|dr|lord bishop of|bishop of|archbishop of|lord|lady|baroness|baron|viscountess|viscount|countess|earl|duke|marquess)\s+(of\s+)?)+/i;
export const shortName = (name = "") => String(name).replace(TITLES, "").split(/\s+(?:of|the)\s+|,/i)[0].trim().split(/\s+/).at(-1) ?? "";

export function faceStore(onReady) {
  const faces = new Map();
  let dead = false;
  const cut = (face) => {
    const size = stepSize(face.need, face.img.naturalWidth || SMALL);
    if (face.sprite && face.sprite.width >= size) return;
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const ctx = sprite.getContext?.("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(face.img, 0, 0, size, size);
    face.sprite = sprite;
    face.natural = face.img.naturalWidth || SMALL;
  };
  const load = (face, sources) => {
    const [src, ...rest] = sources;
    if (!src) { face.busy = false; return; }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      face.busy = false;
      if (dead) return;
      face.img = img;
      cut(face);
      // the circle is all that is kept: several hundred unpacked photographs would be a lot for a phone, and this one comes back from the cache if it is wanted bigger
      face.img = null;
      img.onload = img.onerror = null;
      img.src = "";
      onReady();
      // the view may have been changed while this was on its way, and want this face far larger now
      if (!face.asked && face.need > SMALL * 1.15) {
        face.asked = true;
        face.busy = true;
        load(face, faceSources(face.path, 200));
      }
    };
    img.onerror = () => { if (!dead) load(face, rest); };
    img.src = src;
  };
  // a circle with initials in it, standing where the face would
  const letters = (face, name) => {
    const size = stepSize(face.need, 384);
    if (face.sprite && face.sprite.width >= size) return;
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const ctx = sprite.getContext?.("2d");
    if (!ctx) return;
    ctx.fillStyle = "#2A4168";
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // the whole name where the circle is big enough to read it, else its first letter
    const word = shortName(name);
    const text = size >= 64 && word ? word : (word[0] ?? "?").toUpperCase();
    const font = (px) => `700 ${px}px "Public Sans", system-ui, sans-serif`;
    const px = Math.round(size * (text.length > 1 ? 0.24 : 0.46));
    ctx.font = font(px);
    const wide = ctx.measureText?.(text).width ?? 0;
    if (wide > size * 0.84) ctx.font = font(Math.floor((px * size * 0.84) / wide));
    ctx.fillText(text, size / 2, size / 2 + size * 0.02);
    face.sprite = sprite;
  };
  return {
    want(id, need, name = "") {
      if (!id || typeof Image === "undefined") return;
      need = Math.max(need, FLOOR);
      if (NO_PHOTO.has(id)) {
        const face = faces.get(id) ?? { need, sprite: null };
        faces.set(id, face);
        face.need = Math.max(face.need, need);
        const had = face.sprite;
        letters(face, name);
        if (face.sprite !== had) onReady();
        return;
      }
      let face = faces.get(id);
      const sharp = need > SMALL * 1.15;
      if (!face) {
        face = { need, path: `/portraits/${id}.webp`, img: null, sprite: null, natural: 0, asked: sharp, busy: true };
        faces.set(id, face);
        load(face, faceSources(face.path, sharp ? 200 : 0));
        return;
      }
      face.need = Math.max(face.need, need);
      if (face.busy || !face.sprite) return;
      // wanted bigger than the circle held, and the photograph has more to give
      const bigger = stepSize(face.need, face.natural) > face.sprite.width;
      if (bigger || (sharp && !face.asked)) {
        face.asked = face.asked || sharp;
        face.busy = true;
        load(face, faceSources(face.path, face.asked ? 200 : 0));
      }
    },
    get: (id) => faces.get(id)?.sprite ?? null,
    close() { dead = true; faces.clear(); },
  };
}
