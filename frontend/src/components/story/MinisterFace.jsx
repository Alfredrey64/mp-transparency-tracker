/** @jsxImportSource react */
import { useState } from "react";
import blank from "../../data/blankPortraits.json";
import { faceSources } from "../../lib/portrait";

const noPhoto = new Set(blank);

// A minister's face from the copies kept on this site, with their initials if there is none (or only Parliament's grey outline). `small` is the light copy, for the wall of faces; otherwise the sharpest one first.
const initials = (name) => name.replace(/^(The )?(Dr|Lord|Baroness|Lady|Sir|Dame) /, "").replace(/ of .*$/, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(); // "Lloyd of Effra" is "L", not "LO"

export default function MinisterFace({ minister, size, small = false }) {
  const sources = noPhoto.has(minister.id) ? [] : faceSources(`/portraits/${minister.id}.webp`, small ? 0 : 200);
  const [tried, setTried] = useState(0);
  return (
    <span className="mi-face" aria-hidden="true" data-initials={sources[tried] ? undefined : initials(minister.name)} style={size ? { width: size, height: size } : undefined}>
      {sources[tried] && <img key={sources[tried]} src={sources[tried]} alt="" loading="lazy" decoding="async" onError={() => setTried((n) => n + 1)} />}
    </span>
  );
}
